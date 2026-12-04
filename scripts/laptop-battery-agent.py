#!/usr/bin/env python3
"""
Home-App Laptop & Bluetooth Battery Telemetry Agent (Linux)
Reads /sys/class/power_supply/BAT0/uevent + upower --dump (connected BT headphones/accessories)
and pushes live vitals to NodeR (:3006/api/devices/telemetry).
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.request

NODER_URL = os.environ.get(
    "HOMEAPP_DEVICE_ENDPOINT",
    "http://100.120.34.14:3006/api/devices/telemetry",
)
INTERVAL_SEC = int(os.environ.get("HOMEAPP_POLL_SEC", "45"))


def read_bat0():
    uevent_path = "/sys/class/power_supply/BAT0/uevent"
    if not os.path.exists(uevent_path):
        return None

    kv = {}
    with open(uevent_path, "r", encoding="utf-8") as f:
        for line in f:
            if "=" in line:
                k, v = line.strip().split("=", 1)
                kv[k] = v

    capacity = int(kv.get("POWER_SUPPLY_CAPACITY", "0"))
    status = kv.get("POWER_SUPPLY_STATUS", "Unknown").lower()
    is_charging = status in ("charging", "full")
    energy_now = int(kv.get("POWER_SUPPLY_ENERGY_NOW", "0"))
    energy_full = int(kv.get("POWER_SUPPLY_ENERGY_FULL", "0"))
    energy_design = int(kv.get("POWER_SUPPLY_ENERGY_FULL_DESIGN", "0"))
    power_now = int(kv.get("POWER_SUPPLY_POWER_NOW", "0"))
    cycles = int(kv.get("POWER_SUPPLY_CYCLE_COUNT", "0"))

    time_to_full_min = None
    time_to_empty_min = None
    if power_now > 0:
        if status == "charging" and energy_full >= energy_now:
            time_to_full_min = round(((energy_full - energy_now) / power_now) * 60)
        elif status == "discharging":
            time_to_empty_min = round((energy_now / power_now) * 60)
    elif status == "full":
        time_to_full_min = 0

    health_pct = round((energy_full / energy_design) * 100) if energy_design > 0 else None

    return {
        "id": "laptop",
        "name": "Laptop",
        "kind": "laptop",
        "level": max(0, min(100, capacity)),
        "isCharging": is_charging,
        "statusLabel": status,
        "timeToFullMin": time_to_full_min,
        "timeToEmptyMin": time_to_empty_min,
        "healthPercent": health_pct,
        "cycleCount": cycles,
        "locationLabel": "Red local / Tailscale (Linux)",
        "source": "linux-bat0",
    }


def read_upower_bluetooth():
    devices = []
    try:
        out = subprocess.check_output(["upower", "--dump"], text=True, timeout=5)
    except Exception:
        return devices

    blocks = out.split("\n\n")
    for block in blocks:
        if "headset" in block.lower() or "headphones" in block.lower() or "audio" in block.lower():
            pct_match = re.search(r"percentage:\s+(\d+)%", block)
            model_match = re.search(r"model:\s+(.+)", block)
            if pct_match:
                devices.append({
                    "id": "earbuds",
                    "name": (model_match.group(1).strip() if model_match else "Audífonos"),
                    "kind": "earbuds",
                    "level": int(pct_match.group(1)),
                    "isCharging": "charging" in block.lower() and "discharging" not in block.lower(),
                    "locationLabel": "Emparejados con Laptop",
                    "source": "linux-upower-bt",
                })
    return devices


def post_payload(payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        NODER_URL,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        return resp.status


def run_once():
    bat = read_bat0()
    if bat:
        status = post_payload(bat)
        print(f"[LaptopAgent] Laptop {bat['level']}% (charging={bat['isCharging']}) -> HTTP {status}")
    for bt in read_upower_bluetooth():
        status = post_payload(bt)
        print(f"[LaptopAgent] BT {bt['name']} {bt['level']}% -> HTTP {status}")


if __name__ == "__main__":
    if "--once" in sys.argv:
        run_once()
        sys.exit(0)
    print(f"[LaptopAgent] Sending telemetry every {INTERVAL_SEC}s to {NODER_URL}")
    while True:
        try:
            run_once()
        except Exception as err:
            print(f"[LaptopAgent] Warning: {err}")
        time.sleep(INTERVAL_SEC)
