import {
  canExecutePTZ,
  canListenAudio,
  FALLBACK_EAGLE_CAMERAS,
  getCameraAspectRatio,
  validatePTZCommand,
} from './eagle-api.client';

describe('Eagle Monitor Ported Camera Domain Rules', () => {
  const balconPtz = FALLBACK_EAGLE_CAMERAS[0];
  const dvrFixed = FALLBACK_EAGLE_CAMERAS[2];
  const yiIot = FALLBACK_EAGLE_CAMERAS[3];

  it('validates PTZ capabilities and rejects motor commands on fixed DVR cameras', () => {
    expect(canExecutePTZ(balconPtz)).toBe(true);
    expect(canExecutePTZ(dvrFixed)).toBe(false);

    const blocked = validatePTZCommand(dvrFixed, { action: 'move', direction: 'left' });
    expect(blocked.valid).toBe(false);

    const allowed = validatePTZCommand(balconPtz, { action: 'step_move', direction: 'right' });
    expect(allowed.valid).toBe(true);
  });

  it('enables RTSP audio on PTZ/YI cameras and disables it on coaxial DVR channels', () => {
    expect(canListenAudio(balconPtz)).toBe(true);
    expect(canListenAudio(yiIot)).toBe(true);
    expect(canListenAudio(dvrFixed)).toBe(false);
  });

  it('computes accurate native aspect ratios for Wonsdar Dual-Lens vs 16:9 sensors', () => {
    expect(getCameraAspectRatio(balconPtz)).toBeCloseTo(640 / 720, 3);
    expect(getCameraAspectRatio(yiIot)).toBeCloseTo(16 / 9, 3);
    expect(getCameraAspectRatio(dvrFixed)).toBeCloseTo(16 / 9, 3);
  });
});
