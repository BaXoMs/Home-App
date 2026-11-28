import { ResponsiveLayoutService, AppSectionId } from './responsive-layout.service';

describe('ResponsiveLayoutService', () => {
  const service = new ResponsiveLayoutService();

  it('uses bottom_bar and 2 Bento columns on standard smartphones (390x844)', () => {
    const profile = service.resolveLayout(390, 844);
    expect(profile.deviceClass).toBe('mobile');
    expect(profile.navigationMode).toBe('bottom_bar');
    expect(profile.bentoColumns).toBe(2);
    expect(profile.supportsMasterDetail).toBe(false);
  });

  it('uses 1 Bento column on ultra-compact narrow phones (< 350px)', () => {
    const profile = service.resolveLayout(320, 568);
    expect(profile.deviceClass).toBe('mobile');
    expect(profile.bentoColumns).toBe(1);
  });

  it('switches to navigation_rail and 3 Bento columns on portrait tablets (768x1024)', () => {
    const profile = service.resolveLayout(768, 1024);
    expect(profile.deviceClass).toBe('tablet');
    expect(profile.navigationMode).toBe('navigation_rail');
    expect(profile.bentoColumns).toBe(3);
    expect(profile.supportsMasterDetail).toBe(false);
  });

  it('uses navigation_rail, 4 Bento columns, and master-detail on landscape tablets (1180x820)', () => {
    const profile = service.resolveLayout(1180, 820);
    expect(profile.deviceClass).toBe('tablet_xl');
    expect(profile.navigationMode).toBe('navigation_rail');
    expect(profile.bentoColumns).toBe(4);
    expect(profile.supportsMasterDetail).toBe(true);
  });

  it('registers all 9 official Super-App sections and keeps mobile bottom tabs ergonomic', () => {
    const sections = service.getAllSections();
    expect(sections).toHaveLength(9);
    const ids: AppSectionId[] = sections.map((s) => s.id);
    expect(ids).toEqual([
      'inicio',
      'plantas',
      'acuarios',
      'servidores',
      'domotica',
      'finanzas',
      'recetas',
      'mantenimiento',
      'camaras',
    ]);

    const mobilePrimary = service.getMobilePrimarySections();
    expect(mobilePrimary).toHaveLength(4);
  });
});
