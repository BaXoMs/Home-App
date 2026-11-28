import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../theme/warm-theme';
import {
  AppSectionId,
  ResponsiveLayoutProfile,
  SectionDescriptor,
} from '../layout/responsive-layout.service';

interface AdaptiveNavigationShellProps {
  layout: ResponsiveLayoutProfile;
  sections: SectionDescriptor[];
  mobilePrimarySections: SectionDescriptor[];
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  activeUser: 'Sofi' | 'Alex';
  onSwitchUser: (user: 'Sofi' | 'Alex') => void;
  networkMode: 'LAN' | 'Tailscale';
  onToggleNetworkMode: () => void;
  children: React.ReactNode;
}

export const AdaptiveNavigationShell: React.FC<AdaptiveNavigationShellProps> = ({
  layout,
  sections,
  mobilePrimarySections,
  activeSection,
  onSelectSection,
  activeUser,
  onSwitchUser,
  networkMode,
  onToggleNetworkMode,
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const isTablet = layout.navigationMode === 'navigation_rail';
  const currentMeta = sections.find((s) => s.id === activeSection) || sections[0];

  return (
    <View style={[styles.root, isTablet && styles.rootTablet]}>
      {/* TABLET & LANDSCAPE: Left Navigation Rail (All 9 Sections Visible) */}
      {isTablet && (
        <View
          style={[
            styles.rail,
            { width: layout.deviceClass === 'tablet_xl' ? 232 : 196 },
          ]}
        >
          <View style={styles.railBrand}>
            <View style={styles.brandIconBox}>
              <Ionicons name="home" size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.brandTitle}>Home-App</Text>
              <Text style={styles.brandSub}>Nuestro Hogar</Text>
            </View>
          </View>

          <ScrollView
            style={styles.railScroll}
            showsVerticalScrollIndicator={false}
          >
            {sections.map((sec) => {
              const selected = sec.id === activeSection;
              return (
                <TouchableOpacity
                  key={sec.id}
                  activeOpacity={0.8}
                  onPress={() => onSelectSection(sec.id)}
                  style={[
                    styles.railItem,
                    selected && { backgroundColor: WARM_THEME.colors.primary },
                  ]}
                >
                  <Ionicons
                    name={(selected ? sec.icon : `${sec.icon}-outline`) as any}
                    size={19}
                    color={selected ? '#FFFFFF' : WARM_THEME.colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.railLabel,
                      selected && styles.railLabelSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {sec.label}
                  </Text>
                  {sec.isPausedModule && !selected && (
                    <View style={styles.pausedDot} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Tablet Bottom Profile & Network Switcher */}
          <View style={styles.railFooter}>
            <TouchableOpacity
              onPress={onToggleNetworkMode}
              style={styles.netBadge}
            >
              <View style={styles.onlineDot} />
              <Text style={styles.netBadgeText}>
                NodeR · {networkMode}
              </Text>
            </TouchableOpacity>

            <View style={styles.userPillContainer}>
              {(['Sofi', 'Alex'] as const).map((u) => {
                const isActive = activeUser === u;
                return (
                  <TouchableOpacity
                    key={u}
                    onPress={() => onSwitchUser(u)}
                    style={[
                      styles.userPillBtn,
                      isActive && styles.userPillBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.userPillText,
                        isActive && styles.userPillTextActive,
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* MAIN COLUMN */}
      <View style={styles.mainColumn}>
        {/* Top Warm Header */}
        <View
          style={[
            styles.topBar,
            { paddingHorizontal: layout.horizontalPadding },
          ]}
        >
          <View style={styles.topBarLeft}>
            {activeSection !== 'inicio' && !isTablet && (
              <TouchableOpacity
                onPress={() => onSelectSection('inicio')}
                style={styles.backHomeBtn}
              >
                <Ionicons
                  name="chevron-back"
                  size={20}
                  color={WARM_THEME.colors.textPrimary}
                />
              </TouchableOpacity>
            )}
            <View>
              <Text style={styles.greetingTitle}>
                {activeSection === 'inicio'
                  ? `Hola, ${activeUser} 👋`
                  : currentMeta.label}
              </Text>
              <TouchableOpacity
                onPress={onToggleNetworkMode}
                style={styles.statusRow}
              >
                <View style={styles.onlineDot} />
                <Text style={styles.greetingSub}>
                  Nuestro Hogar · {networkMode} Conectado
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* User Pill Toggle on Mobile / Quick Context on Tablet */}
          <View style={styles.userPillContainer}>
            {(['Sofi', 'Alex'] as const).map((u) => {
              const isActive = activeUser === u;
              return (
                <TouchableOpacity
                  key={u}
                  activeOpacity={0.85}
                  onPress={() => onSwitchUser(u)}
                  style={[
                    styles.userPillBtn,
                    isActive && styles.userPillBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.userPillText,
                      isActive && styles.userPillTextActive,
                    ]}
                  >
                    {u}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Active Screen Viewport */}
        <View style={styles.viewport}>{children}</View>

        {/* MOBILE: Bottom Navigation Bar + All-Sections Sheet */}
        {!isTablet && (
          <View style={styles.bottomBar}>
            {mobilePrimarySections.map((sec) => {
              const selected = sec.id === activeSection;
              return (
                <TouchableOpacity
                  key={sec.id}
                  activeOpacity={0.75}
                  onPress={() => onSelectSection(sec.id)}
                  style={styles.bottomTab}
                >
                  <Ionicons
                    name={(selected ? sec.icon : `${sec.icon}-outline`) as any}
                    size={22}
                    color={
                      selected
                        ? WARM_THEME.colors.primary
                        : WARM_THEME.colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.bottomTabLabel,
                      selected && styles.bottomTabLabelActive,
                    ]}
                  >
                    {sec.shortLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setMenuOpen(true)}
              style={styles.bottomTab}
            >
              <Ionicons
                name={menuOpen ? 'grid' : 'menu-outline'}
                size={23}
                color={
                  !mobilePrimarySections.some((s) => s.id === activeSection)
                    ? WARM_THEME.colors.primary
                    : WARM_THEME.colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.bottomTabLabel,
                  !mobilePrimarySections.some((s) => s.id === activeSection) &&
                    styles.bottomTabLabelActive,
                ]}
              >
                Menú
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* MOBILE ALL-9-MODULES LAUNCHER SHEET */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheetCard}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Secciones del Hogar</Text>
                <Text style={styles.sheetSubtitle}>
                  9 módulos integrados en NodeR
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setMenuOpen(false)}
                style={styles.closeBtn}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={WARM_THEME.colors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.sheetGrid}>
              {sections.map((sec) => {
                const selected = sec.id === activeSection;
                return (
                  <TouchableOpacity
                    key={sec.id}
                    activeOpacity={0.8}
                    onPress={() => {
                      onSelectSection(sec.id);
                      setMenuOpen(false);
                    }}
                    style={[
                      styles.sheetModuleBtn,
                      selected && {
                        borderColor: sec.accentColor,
                        backgroundColor: sec.softColor,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.sheetIconCircle,
                        { backgroundColor: sec.accentColor },
                      ]}
                    >
                      <Ionicons
                        name={sec.icon as any}
                        size={18}
                        color="#FFFFFF"
                      />
                    </View>
                    <Text style={styles.sheetModuleLabel}>{sec.label}</Text>
                    {sec.isPausedModule && (
                      <Text style={styles.pausedTag}>En pausa</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
  },
  rootTablet: {
    flexDirection: 'row',
  },
  rail: {
    backgroundColor: '#F5F1E9',
    borderRightWidth: 1,
    borderRightColor: WARM_THEME.colors.border,
    paddingVertical: 20,
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  railBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
    marginBottom: 18,
  },
  brandIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: WARM_THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  brandSub: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
  },
  railScroll: {
    flex: 1,
  },
  railItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 4,
  },
  railLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: WARM_THEME.colors.textPrimary,
    flex: 1,
  },
  railLabelSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  pausedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: WARM_THEME.colors.recetas,
  },
  railFooter: {
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
    paddingTop: 12,
    gap: 10,
  },
  netBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  netBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  mainColumn: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: WARM_THEME.colors.border,
    backgroundColor: WARM_THEME.colors.background,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  backHomeBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
    letterSpacing: -0.3,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2D6A4F',
  },
  greetingSub: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
  },
  userPillContainer: {
    flexDirection: 'row',
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 22,
    padding: 3,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  userPillBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
  },
  userPillBtnActive: {
    backgroundColor: WARM_THEME.colors.textPrimary,
  },
  userPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  userPillTextActive: {
    color: '#FFFFFF',
  },
  viewport: {
    flex: 1,
  },
  bottomBar: {
    height: 68,
    backgroundColor: WARM_THEME.colors.surface,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  bottomTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    minWidth: 62,
  },
  bottomTabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: WARM_THEME.colors.textSecondary,
    marginTop: 3,
  },
  bottomTabLabelActive: {
    color: WARM_THEME.colors.primary,
    fontWeight: '800',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(41, 37, 36, 0.42)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: WARM_THEME.colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 32,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: WARM_THEME.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  sheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sheetModuleBtn: {
    width: '31%',
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    alignItems: 'center',
  },
  sheetIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  sheetModuleLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
    textAlign: 'center',
  },
  pausedTag: {
    fontSize: 9,
    fontWeight: '700',
    color: WARM_THEME.colors.recetas,
    marginTop: 3,
  },
});
