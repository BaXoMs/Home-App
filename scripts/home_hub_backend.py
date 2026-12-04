#!/usr/bin/env python3
"""
Home-App Unified Backend Module for NodeR (Raspberry Pi 4)
Mounted inside power_bridge.py on port :3006.

Provides:
1. Exclusive 2-user Auth (Mayetezi & Sebastián) with Google OAuth token verification
   and HMAC-SHA256 session tokens.
2. SQLite Shared State (Metas, Plantas, Acuario, Recetas, Mantenimiento, Actividad)
   vs Strictly Private Per-User State (Finanzas - NEVER shared).
3. Lightweight Real Domótica Bridge:
   - CozyLife local TCP :5555 JSON protocol
   - Lloyd's Smart, Tecnolite Connect & Tuya Wi-Fi switches via tinytuya LAN
"""

import hashlib
import hmac
import json
import os
import secrets
import socket
import sqlite3
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "home_app.db")
AUTH_CONFIG_PATH = os.path.join(BASE_DIR, "auth_config.json")
SESSION_SECRET_PATH = os.path.join(BASE_DIR, ".home_session_secret")

ALLOWED_USER_NAMES = ("Mayetezi", "Sebastián")
SHARED_KEYS = {
    "goals",
    "plants",
    "plant_logs",
    "plant_settings",
    "aquarium",
    "recipes",
    "maintenance",
    "activity",
}
PRIVATE_KEYS = {
    "finanzas_expenses",
    "finanzas_tarjetas",
    "finanzas_servicios",
    "finanzas_budget",
}


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _get_session_secret() -> bytes:
    if os.path.exists(SESSION_SECRET_PATH):
        with open(SESSION_SECRET_PATH, "r", encoding="utf-8") as f:
            val = f.read().strip()
            if val:
                return val.encode("utf-8")
    secret = secrets.token_hex(32)
    with open(SESSION_SECRET_PATH, "w", encoding="utf-8") as f:
        f.write(secret)
    os.chmod(SESSION_SECRET_PATH, 0o600)
    return secret.encode("utf-8")


def _load_auth_config() -> Dict[str, Any]:
    default_cfg = {
        "google_client_id": "",
        "allowed_emails": {},
        "allow_local_quick_auth": True,
    }
    if not os.path.exists(AUTH_CONFIG_PATH):
        with open(AUTH_CONFIG_PATH, "w", encoding="utf-8") as f:
            json.dump(default_cfg, f, indent=2, ensure_ascii=False)
        os.chmod(AUTH_CONFIG_PATH, 0o600)
        return default_cfg
    try:
        with open(AUTH_CONFIG_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            return {**default_cfg, **data}
    except Exception:
        return default_cfg


def _save_auth_config(cfg: Dict[str, Any]) -> None:
    with open(AUTH_CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)
    os.chmod(AUTH_CONFIG_PATH, 0o600)


def init_db() -> None:
    conn = sqlite3.connect(DB_PATH)
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS shared_state (
                key TEXT PRIMARY KEY,
                value_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                updated_by TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS private_state (
                owner_id TEXT NOT NULL,
                key TEXT NOT NULL,
                value_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (owner_id, key)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS domotica_devices (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                room TEXT NOT NULL,
                brand TEXT NOT NULL,
                kind TEXT NOT NULL,
                ip TEXT,
                device_id TEXT,
                local_key TEXT,
                protocol_version TEXT DEFAULT '3.3',
                is_on INTEGER DEFAULT 0,
                brightness INTEGER DEFAULT 100,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


init_db()


def issue_token(user: str, email: str = "") -> str:
    payload = f"{user}|{email}|{int(time.time())}"
    sig = hmac.new(_get_session_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}|{sig}"


def verify_token(token: Optional[str]) -> Optional[Dict[str, str]]:
    if not token:
        return None
    parts = token.strip().split("|")
    if len(parts) != 4:
        return None
    user, email, ts, sig = parts
    if user not in ALLOWED_USER_NAMES:
        return None
    payload = f"{user}|{email}|{ts}"
    expected = hmac.new(_get_session_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    return {"user": user, "email": email}


def _extract_token(headers: Any) -> Optional[str]:
    auth = headers.get("Authorization") or headers.get("X-Home-Token") or ""
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    return auth.strip() or None


def _verify_google_token(access_token: str = "", id_token: str = "") -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    try:
        if access_token:
            req = urllib.request.Request(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            with urllib.request.urlopen(req, timeout=6) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data, None
        if id_token:
            url = f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token)}"
            with urllib.request.urlopen(url, timeout=6) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data, None
        return None, "Falta access_token o id_token de Google."
    except urllib.error.HTTPError as e:
        return None, f"Google rechazó el token (HTTP {e.code})."
    except Exception as e:
        return None, f"No se pudo verificar con Google: {e}"


# ---------------------------------------------------------------------------
# REAL DOMÓTICA DRIVERS (CozyLife TCP :5555 + Tuya Local via tinytuya)
# ---------------------------------------------------------------------------

def _send_cozylife_command(ip: str, turn_on: bool, brightness: Optional[int] = None) -> Tuple[bool, str]:
    if not ip:
        return False, "Falta la dirección IP del foco CozyLife."
    try:
        sn = str(int(time.time() * 1000))
        data_map: Dict[str, Any] = {"1": bool(turn_on)}
        attrs = [1]
        if turn_on and brightness is not None:
            # CozyLife brightness scale: 0..1000
            clamped = max(1, min(100, int(brightness)))
            attrs.append(4)
            data_map["4"] = clamped * 10
        payload = {
            "cmd": 3,
            "pv": 0,
            "sn": sn,
            "msg": {
                "attr": attrs,
                "data": data_map,
            },
        }
        raw = (json.dumps(payload, separators=(",", ":")) + "\r\n").encode("utf-8")
        with socket.create_connection((ip, 5555), timeout=2.5) as sock:
            sock.sendall(raw)
            sock.settimeout(1.0)
            try:
                sock.recv(512)
            except socket.timeout:
                pass
        return True, f"CozyLife ({ip}) {'encendido' if turn_on else 'apagado'}."
    except Exception as e:
        return False, f"No se pudo conectar a CozyLife ({ip}:5555): {e}"


def _send_tuya_command(
    ip: str,
    device_id: str,
    local_key: str,
    protocol_version: str,
    kind: str,
    turn_on: bool,
    brightness: Optional[int] = None,
) -> Tuple[bool, str]:
    if not ip or not device_id or not local_key:
        return False, "Faltan IP, Device ID o Local Key para control local Tuya/Lloyd's/Tecnolite."
    try:
        import tinytuya  # type: ignore
    except ImportError:
        return False, "tinytuya no está instalado en NodeR."

    try:
        ver = float(protocol_version or "3.3")
        if kind == "light":
            dev = tinytuya.BulbDevice(dev_id=device_id, address=ip, local_key=local_key, version=ver)
            dev.set_socketTimeout(2.5)
            dev.set_socketRetryLimit(1)
            if turn_on:
                dev.turn_on()
                if brightness is not None:
                    dev.set_brightness_percentage(max(1, min(100, int(brightness))))
            else:
                dev.turn_off()
        else:
            dev = tinytuya.OutletDevice(dev_id=device_id, address=ip, local_key=local_key, version=ver)
            dev.set_socketTimeout(2.5)
            dev.set_socketRetryLimit(1)
            if turn_on:
                dev.turn_on()
            else:
                dev.turn_off()
        return True, f"Dispositivo Tuya ({ip}) {'encendido' if turn_on else 'apagado'}."
    except Exception as e:
        return False, f"Error de control local Tuya ({ip}): {e}"


def _discover_lan_devices() -> Dict[str, Any]:
    found: List[Dict[str, Any]] = []
    # 1. Tuya UDP scan (Lloyd's Smart, Tecnolite, switches)
    try:
        import tinytuya  # type: ignore
        scanned = tinytuya.deviceScan(verbose=False, maxretry=1)
        for ip, info in (scanned or {}).items():
            found.append({
                "ip": ip,
                "device_id": info.get("gwId") or info.get("id") or "",
                "protocol_version": str(info.get("version") or "3.3"),
                "brand_hint": "lloyds_smart",
                "source": "tuya-udp",
            })
    except Exception:
        pass
    return {"discovered": found, "count": len(found)}


def _serialize_device(row: Tuple[Any, ...]) -> Dict[str, Any]:
    return {
        "id": row[0],
        "name": row[1],
        "room": row[2],
        "brand": row[3],
        "kind": row[4],
        "ip": row[5] or "",
        "deviceId": row[6] or "",
        "hasLocalKey": bool(row[7]),
        "protocolVersion": row[8] or "3.3",
        "isOn": bool(row[9]),
        "brightness": int(row[10] if row[10] is not None else 100),
        "updatedAt": row[11],
    }


# ---------------------------------------------------------------------------
# HTTP DISPATCHER (Plugged into PowerBridgeHandler)
# ---------------------------------------------------------------------------

def handle_home_request(
    method: str,
    path: str,
    headers: Any,
    body: Dict[str, Any],
) -> Optional[Tuple[int, Dict[str, Any]]]:
    """
    Returns (status_code, json_payload) if path belongs to /api/home/*,
    or None if PowerBridgeHandler should handle it.
    """
    if not path.startswith("/api/home/"):
        return None

    # --- AUTH ENDPOINTS ---
    if method == "GET" and path == "/api/home/auth/config":
        cfg = _load_auth_config()
        return 200, {
            "googleClientId": cfg.get("google_client_id", ""),
            "googleConfigured": bool(cfg.get("google_client_id")) and len(cfg.get("allowed_emails", {})) > 0,
            "allowedUsers": list(ALLOWED_USER_NAMES),
            "allowLocalQuickAuth": bool(cfg.get("allow_local_quick_auth", True)),
            "configuredEmailsCount": len(cfg.get("allowed_emails", {})),
        }

    if method == "POST" and path == "/api/home/auth/google":
        cfg = _load_auth_config()
        allowed_emails = {k.lower().strip(): v for k, v in cfg.get("allowed_emails", {}).items()}
        info, err = _verify_google_token(
            access_token=str(body.get("accessToken") or ""),
            id_token=str(body.get("idToken") or ""),
        )
        if err or not info:
            return 401, {"error": err or "Token de Google inválido."}

        email = str(info.get("email") or "").lower().strip()
        if not email or email not in allowed_emails:
            return 403, {
                "error": f"Acceso denegado para {email or 'cuenta desconocida'}. Esta app es exclusiva de Mayetezi y Sebastián."
            }

        user_name = allowed_emails[email]
        if user_name not in ALLOWED_USER_NAMES:
            return 403, {"error": "Cuenta no autorizada."}

        token = issue_token(user_name, email)
        return 200, {
            "success": True,
            "token": token,
            "user": user_name,
            "email": email,
            "picture": info.get("picture", ""),
        }

    if method == "POST" and path == "/api/home/auth/local":
        cfg = _load_auth_config()
        if not cfg.get("allow_local_quick_auth", True):
            return 403, {"error": "El acceso local rápido está desactivado. Iniciá sesión con Google."}
        user_name = str(body.get("user") or "").strip()
        if user_name not in ALLOWED_USER_NAMES:
            return 403, {"error": "Solo se permiten las cuentas de Mayetezi y Sebastián."}
        token = issue_token(user_name, "")
        return 200, {"success": True, "token": token, "user": user_name, "email": ""}

    # All remaining /api/home/* endpoints require a valid session token
    session = verify_token(_extract_token(headers))
    if not session:
        return 401, {"error": "Sesión requerida. Iniciá sesión como Mayetezi o Sebastián."}

    current_user = session["user"]

    if method == "GET" and path == "/api/home/auth/me":
        return 200, {"authenticated": True, "user": current_user, "email": session["email"]}

    if method == "POST" and path == "/api/home/auth/configure":
        cfg = _load_auth_config()
        if "googleClientId" in body:
            cfg["google_client_id"] = str(body["googleClientId"]).strip()
        if "mayeteziEmail" in body or "sebastianEmail" in body:
            emails: Dict[str, str] = {}
            m_mail = str(body.get("mayeteziEmail") or "").lower().strip()
            s_mail = str(body.get("sebastianEmail") or "").lower().strip()
            if m_mail:
                emails[m_mail] = "Mayetezi"
            if s_mail:
                emails[s_mail] = "Sebastián"
            if emails:
                cfg["allowed_emails"] = emails
        if "allowLocalQuickAuth" in body:
            cfg["allow_local_quick_auth"] = bool(body["allowLocalQuickAuth"])
        _save_auth_config(cfg)
        return 200, {"success": True, "message": "Configuración de Google Auth guardada en NodeR."}

    # --- SHARED SYNC (Metas, Plantas, Acuario, Recetas, Mantenimiento, Actividad) ---
    if method == "GET" and path == "/api/home/sync/shared":
        conn = sqlite3.connect(DB_PATH)
        try:
            rows = conn.execute("SELECT key, value_json, updated_at, updated_by FROM shared_state").fetchall()
            data = {}
            meta = {}
            for k, v_json, u_at, u_by in rows:
                try:
                    data[k] = json.loads(v_json)
                    meta[k] = {"updatedAt": u_at, "updatedBy": u_by}
                except Exception:
                    pass
            return 200, {"shared": data, "meta": meta}
        finally:
            conn.close()

    if method == "POST" and path.startswith("/api/home/sync/shared/"):
        key = path.split("/api/home/sync/shared/", 1)[1].strip("/")
        if key not in SHARED_KEYS:
            return 400, {"error": f"Clave compartida no permitida: {key}"}
        if "value" not in body:
            return 400, {"error": "Falta el campo 'value'."}
        conn = sqlite3.connect(DB_PATH)
        try:
            now = _utc_now()
            conn.execute(
                """
                INSERT INTO shared_state (key, value_json, updated_at, updated_by)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET
                    value_json = excluded.value_json,
                    updated_at = excluded.updated_at,
                    updated_by = excluded.updated_by
                """,
                (key, json.dumps(body["value"], ensure_ascii=False), now, current_user),
            )
            conn.commit()
            return 200, {"success": True, "key": key, "updatedAt": now, "updatedBy": current_user}
        finally:
            conn.close()

    # --- PRIVATE SYNC (Finanzas — STRICTLY ISOLATED PER USER) ---
    if method == "GET" and path == "/api/home/sync/private":
        conn = sqlite3.connect(DB_PATH)
        try:
            rows = conn.execute(
                "SELECT key, value_json, updated_at FROM private_state WHERE owner_id = ?",
                (current_user,),
            ).fetchall()
            data = {}
            for k, v_json, _ in rows:
                try:
                    data[k] = json.loads(v_json)
                except Exception:
                    pass
            return 200, {"owner": current_user, "private": data}
        finally:
            conn.close()

    if method == "POST" and path.startswith("/api/home/sync/private/"):
        key = path.split("/api/home/sync/private/", 1)[1].strip("/")
        if key not in PRIVATE_KEYS:
            return 400, {"error": f"Clave privada no permitida: {key}"}
        if "value" not in body:
            return 400, {"error": "Falta el campo 'value'."}
        conn = sqlite3.connect(DB_PATH)
        try:
            now = _utc_now()
            conn.execute(
                """
                INSERT INTO private_state (owner_id, key, value_json, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(owner_id, key) DO UPDATE SET
                    value_json = excluded.value_json,
                    updated_at = excluded.updated_at
                """,
                (current_user, key, json.dumps(body["value"], ensure_ascii=False), now),
            )
            conn.commit()
            return 200, {"success": True, "owner": current_user, "key": key, "updatedAt": now}
        finally:
            conn.close()

    # --- REAL DOMÓTICA ENDPOINTS ---
    if method == "GET" and path == "/api/home/domotica/devices":
        conn = sqlite3.connect(DB_PATH)
        try:
            rows = conn.execute(
                "SELECT id, name, room, brand, kind, ip, device_id, local_key, protocol_version, is_on, brightness, updated_at FROM domotica_devices ORDER BY room, name"
            ).fetchall()
            return 200, {"devices": [_serialize_device(r) for r in rows]}
        finally:
            conn.close()

    if method == "GET" and path == "/api/home/domotica/discover":
        return 200, _discover_lan_devices()

    if method == "POST" and path == "/api/home/domotica/devices":
        name = str(body.get("name") or "").strip()
        room = str(body.get("room") or "Sala").strip()
        brand = str(body.get("brand") or "cozylife").strip()
        kind = str(body.get("kind") or "light").strip()
        ip = str(body.get("ip") or "").strip()
        device_id = str(body.get("deviceId") or "").strip()
        local_key = str(body.get("localKey") or "").strip()
        protocol_version = str(body.get("protocolVersion") or "3.3").strip()
        dev_id = str(body.get("id") or f"dom-{int(time.time() * 1000)}")

        if not name:
            return 400, {"error": "El nombre del dispositivo es obligatorio."}

        now = _utc_now()
        conn = sqlite3.connect(DB_PATH)
        try:
            conn.execute(
                """
                INSERT INTO domotica_devices (id, name, room, brand, kind, ip, device_id, local_key, protocol_version, is_on, brightness, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 100, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    room = excluded.room,
                    brand = excluded.brand,
                    kind = excluded.kind,
                    ip = excluded.ip,
                    device_id = excluded.device_id,
                    local_key = CASE WHEN excluded.local_key != '' THEN excluded.local_key ELSE domotica_devices.local_key END,
                    protocol_version = excluded.protocol_version,
                    updated_at = excluded.updated_at
                """,
                (dev_id, name, room, brand, kind, ip, device_id, local_key, protocol_version, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT id, name, room, brand, kind, ip, device_id, local_key, protocol_version, is_on, brightness, updated_at FROM domotica_devices WHERE id = ?",
                (dev_id,),
            ).fetchone()
            return 200, {"success": True, "device": _serialize_device(row)}
        finally:
            conn.close()

    if method == "DELETE" and path.startswith("/api/home/domotica/devices/"):
        dev_id = path.split("/api/home/domotica/devices/", 1)[1].strip("/")
        conn = sqlite3.connect(DB_PATH)
        try:
            conn.execute("DELETE FROM domotica_devices WHERE id = ?", (dev_id,))
            conn.commit()
            return 200, {"success": True, "deletedId": dev_id}
        finally:
            conn.close()

    if method == "POST" and path.startswith("/api/home/domotica/devices/") and path.endswith("/command"):
        dev_id = path.split("/api/home/domotica/devices/", 1)[1].rsplit("/command", 1)[0].strip("/")
        conn = sqlite3.connect(DB_PATH)
        try:
            row = conn.execute(
                "SELECT id, name, room, brand, kind, ip, device_id, local_key, protocol_version, is_on, brightness, updated_at FROM domotica_devices WHERE id = ?",
                (dev_id,),
            ).fetchone()
            if not row:
                return 404, {"error": "Dispositivo no encontrado."}

            dev_brand = row[3]
            dev_kind = row[4]
            dev_ip = row[5] or ""
            dev_tuya_id = row[6] or ""
            dev_local_key = row[7] or ""
            dev_ver = row[8] or "3.3"

            target_on = bool(body.get("isOn", not bool(row[9])))
            brightness = body.get("brightness")

            reachable = False
            msg = ""
            if dev_brand == "cozylife":
                reachable, msg = _send_cozylife_command(dev_ip, target_on, brightness)
            elif dev_brand in ("lloyds_smart", "tecnolite", "tuya_switch"):
                reachable, msg = _send_tuya_command(
                    dev_ip, dev_tuya_id, dev_local_key, dev_ver, dev_kind, target_on, brightness
                )
            else:
                reachable, msg = False, f"Marca '{dev_brand}' guardada (sin driver LAN automático)."

            now = _utc_now()
            new_brightness = int(brightness) if brightness is not None else int(row[10] or 100)
            conn.execute(
                "UPDATE domotica_devices SET is_on = ?, brightness = ?, updated_at = ? WHERE id = ?",
                (1 if target_on else 0, new_brightness, now, dev_id),
            )
            conn.commit()
            updated_row = conn.execute(
                "SELECT id, name, room, brand, kind, ip, device_id, local_key, protocol_version, is_on, brightness, updated_at FROM domotica_devices WHERE id = ?",
                (dev_id,),
            ).fetchone()
            return 200, {
                "success": True,
                "reachable": reachable,
                "message": msg,
                "device": _serialize_device(updated_row),
            }
        finally:
            conn.close()

    return 404, {"error": f"Endpoint Home-App no encontrado: {method} {path}"}
