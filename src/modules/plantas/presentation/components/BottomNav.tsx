import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type NavTab = 'hoy' | 'jardin' | 'temporada';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenAddModal,
}) => {
  return (
    <View style={styles.container}>
      {/* Hoy */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelectTab('hoy')}
        style={styles.tabButton}
      >
        <Ionicons
          name={currentTab === 'hoy' ? 'home' : 'home-outline'}
          size={21}
          color={currentTab === 'hoy' ? '#144637' : '#A8A29E'}
        />
        <Text style={[styles.tabLabel, currentTab === 'hoy' && styles.activeTabLabel]}>
          Hoy
        </Text>
      </TouchableOpacity>

      {/* Mi Jardín */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelectTab('jardin')}
        style={styles.tabButton}
      >
        <Ionicons
          name={currentTab === 'jardin' ? 'leaf' : 'leaf-outline'}
          size={21}
          color={currentTab === 'jardin' ? '#144637' : '#A8A29E'}
        />
        <Text style={[styles.tabLabel, currentTab === 'jardin' && styles.activeTabLabel]}>
          Mi Jardín
        </Text>
      </TouchableOpacity>

      {/* Center Floating + Button */}
      <View style={styles.centerFloatingWrapper}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenAddModal}
          style={styles.floatingButton}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Temporada */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelectTab('temporada')}
        style={styles.tabButton}
      >
        <Ionicons
          name={currentTab === 'temporada' ? 'options' : 'options-outline'}
          size={21}
          color={currentTab === 'temporada' ? '#144637' : '#A8A29E'}
        />
        <Text style={[styles.tabLabel, currentTab === 'temporada' && styles.activeTabLabel]}>
          Temporada
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 68,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A8A29E',
    marginTop: 2,
  },
  activeTabLabel: {
    color: '#144637',
    fontWeight: '800',
  },
  centerFloatingWrapper: {
    position: 'relative',
    top: -16,
  },
  floatingButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#144637',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 6,
    shadowColor: '#0E3B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
});
