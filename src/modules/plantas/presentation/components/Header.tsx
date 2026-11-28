import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HeaderProps {
  totalPlants: number;
  seasonFactor: number;
  activeUser: 'Sofi' | 'Alex';
  onSwitchUser: (user: 'Sofi' | 'Alex') => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalPlants,
  seasonFactor,
  activeUser,
  onSwitchUser,
}) => {
  return (
    <View style={styles.header}>
      {/* Left: Branding */}
      <View style={styles.brandContainer}>
        <View style={styles.iconCircle}>
          <Ionicons name="leaf" size={22} color="#6EE7B7" />
        </View>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Nuestro Jardín</Text>
            <Text style={styles.heart}>❤️</Text>
          </View>
          <Text style={styles.subtitle}>
            {totalPlants} plantas en casa • Factor {seasonFactor.toFixed(2)}x
          </Text>
        </View>
      </View>

      {/* Right: User Switcher */}
      <View style={styles.switcherContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSwitchUser('Sofi')}
          style={[styles.userButton, activeUser === 'Sofi' && styles.activeUserButton]}
        >
          <Text style={styles.userEmoji}>👧</Text>
          <Text
            style={[
              styles.userText,
              activeUser === 'Sofi' ? styles.activeUserText : styles.inactiveUserText,
            ]}
          >
            Sofi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSwitchUser('Alex')}
          style={[styles.userButton, activeUser === 'Alex' && styles.activeUserButton]}
        >
          <Text style={styles.userEmoji}>👦</Text>
          <Text
            style={[
              styles.userText,
              activeUser === 'Alex' ? styles.activeUserText : styles.inactiveUserText,
            ]}
          >
            Alex
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#144637',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(6, 78, 59, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.2)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  heart: {
    fontSize: 13,
  },
  subtitle: {
    fontSize: 11,
    color: 'rgba(167, 243, 208, 0.8)',
    fontWeight: '500',
    marginTop: 1,
  },
  switcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#0B2920',
    padding: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(6, 78, 59, 0.6)',
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
  },
  activeUserButton: {
    backgroundColor: '#EAB308',
  },
  userEmoji: {
    fontSize: 12,
  },
  userText: {
    fontSize: 12,
    fontWeight: '700',
  },
  activeUserText: {
    color: '#144637',
  },
  inactiveUserText: {
    color: 'rgba(167, 243, 208, 0.7)',
  },
});
