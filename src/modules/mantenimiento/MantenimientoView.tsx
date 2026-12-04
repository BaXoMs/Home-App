import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';

export interface HomeMaintenanceTask {
  id: string;
  title: string;
  frequencyLabel: string;
  dueLabel: string;
  assignedTo: 'Mayetezi' | 'Sebastián';
  area: 'Acuario' | 'Jardín' | 'Clima y Agua' | 'Hogar';
  completed: boolean;
}

interface MantenimientoViewProps {
  layout: ResponsiveLayoutProfile;
  tasks: HomeMaintenanceTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<HomeMaintenanceTask, 'id' | 'completed'>) => void;
}

export const MantenimientoView: React.FC<MantenimientoViewProps> = ({
  layout,
  tasks,
  onToggleTask,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState('Semanal');
  const [area, setArea] = useState<HomeMaintenanceTask['area']>('Hogar');
  const [assignedTo, setAssignedTo] = useState<'Mayetezi' | 'Sebastián'>('Mayetezi');
  const [showForm, setShowForm] = useState(false);

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleCreate = () => {
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      frequencyLabel: frequency,
      dueLabel: 'Pendiente',
      assignedTo,
      area,
    });
    setTitle('');
    setShowForm(false);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerBlock}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Mantenimiento y turnos</Text>
          <Text style={styles.subtitle}>
            {completedCount} de {tasks.length} completadas esta semana
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowForm((v) => !v)}
          style={styles.addBtn}
        >
          <Text style={styles.addBtnText}>
            {showForm ? 'Cancelar' : 'Nueva tarea'}
          </Text>
        </TouchableOpacity>
      </View>

      {showForm && (
        <View style={styles.formBlock}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Describe la tarea (ej. Cambiar carbón activado)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />
          <View style={styles.rowWrap}>
            {(['Acuario', 'Jardín', 'Clima y Agua', 'Hogar'] as const).map(
              (a) => (
                <TouchableOpacity
                  key={a}
                  onPress={() => setArea(a)}
                  style={[styles.chip, area === a && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      area === a && styles.chipTextActive,
                    ]}
                  >
                    {a}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
          <View style={styles.rowWrap}>
            {(['Mayetezi', 'Sebastián'] as const).map((u) => (
              <TouchableOpacity
                key={u}
                onPress={() => setAssignedTo(u)}
                style={[styles.chip, assignedTo === u && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    assignedTo === u && styles.chipTextActive,
                  ]}
                >
                  Turno {u}
                </Text>
              </TouchableOpacity>
            ))}
            {(['Semanal', 'Cada 15 días', 'Mensual'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFrequency(f)}
                style={[styles.chip, frequency === f && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    frequency === f && styles.chipTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={handleCreate} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Guardar tarea</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.list}>
        {tasks.map((task) => (
          <TouchableOpacity
            key={task.id}
            activeOpacity={0.8}
            onPress={() => onToggleTask(task.id)}
            style={styles.taskRow}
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
                {task.area} ({task.frequencyLabel}) — {task.dueLabel}
              </Text>
            </View>
            <Text style={styles.assigneeText}>{task.assignedTo}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 14, paddingBottom: 36, gap: 16 },
  headerBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: WARM_THEME.colors.mantenimiento,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  formBlock: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 10,
  },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chipActive: { backgroundColor: WARM_THEME.colors.mantenimiento },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  chipTextActive: { color: '#FFFFFF' },
  saveBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  list: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 14,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: WARM_THEME.colors.border,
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
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  assigneeText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.mantenimiento,
  },
});
