import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';

export interface HomeMaintenanceTask {
  id: string;
  title: string;
  frequencyLabel: string;
  dueLabel: string;
  assignedTo: 'Sofi' | 'Alex';
  area: 'Acuario' | 'Jardín' | 'Clima y Agua' | 'Hogar';
  completed: boolean;
}

interface MantenimientoViewProps {
  layout: ResponsiveLayoutProfile;
  tasks: HomeMaintenanceTask[];
  onToggleTask: (id: string) => void;
}

export const MantenimientoView: React.FC<MantenimientoViewProps> = ({
  layout,
  tasks,
  onToggleTask,
}) => {
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroBanner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>
            Mantenimiento Preventivo y Turnos Rotativos
          </Text>
          <Text style={styles.heroSub}>
            {completedCount} de {tasks.length} tareas completadas esta semana · Avisos ligados a Telegram
          </Text>
        </View>
        <View style={styles.counterCircle}>
          <Text style={styles.counterText}>
            {completedCount}/{tasks.length}
          </Text>
        </View>
      </View>

      <View style={styles.list}>
        {tasks.map((task) => (
          <TouchableOpacity
            key={task.id}
            activeOpacity={0.8}
            onPress={() => onToggleTask(task.id)}
            style={[styles.taskCard, task.completed && styles.taskCardDone]}
          >
            <Ionicons
              name={task.completed ? 'checkbox' : 'square-outline'}
              size={22}
              color={
                task.completed
                  ? WARM_THEME.colors.plantas
                  : WARM_THEME.colors.mantenimiento
              }
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.taskTitle,
                  task.completed && styles.taskTitleDone,
                ]}
              >
                {task.title}
              </Text>
              <Text style={styles.taskMeta}>
                {task.area} · {task.frequencyLabel} · {task.dueLabel}
              </Text>
            </View>
            <View style={styles.assigneePill}>
              <Text style={styles.assigneeText}>
                {task.assignedTo === 'Sofi' ? '👧 Sofi' : '👦 Alex'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 14, paddingBottom: 36, gap: 14 },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARM_THEME.colors.mantenimiento,
    borderRadius: WARM_THEME.radii.lg,
    padding: 18,
    gap: 12,
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroSub: {
    fontSize: 12,
    color: '#F3E8EE',
    marginTop: 3,
  },
  counterCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  list: { gap: 10 },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  taskCardDone: {
    opacity: 0.72,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: WARM_THEME.colors.textSecondary,
  },
  taskMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  assigneePill: {
    backgroundColor: WARM_THEME.colors.mantenimientoSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  assigneeText: {
    fontSize: 11,
    fontWeight: '800',
    color: WARM_THEME.colors.mantenimiento,
  },
});
