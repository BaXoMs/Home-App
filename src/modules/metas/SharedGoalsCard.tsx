import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import {
  calculateGoalSummary,
  GoalCategory,
  HomeUser,
  SharedGoal,
} from './domain/shared-goals.service';

interface SharedGoalsCardProps {
  goals: SharedGoal[];
  activeUser: HomeUser;
  onAddGoal: (goal: {
    title: string;
    category: GoalCategory;
    targetAmount: number;
    deadlineLabel?: string;
  }) => void;
  onContributeGoal: (goalId: string, amount: number, by: HomeUser) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const SharedGoalsCard: React.FC<SharedGoalsCardProps> = ({
  goals,
  activeUser,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) => {
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [targetStr, setTargetStr] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Ahorro');
  const [deadline, setDeadline] = useState('');

  const [contributingId, setContributingId] = useState<string | null>(null);
  const [contribStr, setContribStr] = useState('');

  const handleCreate = () => {
    const targetAmount = Number(targetStr);
    if (!title.trim() || !targetAmount || targetAmount <= 0) return;
    onAddGoal({
      title: title.trim(),
      category,
      targetAmount,
      deadlineLabel: deadline.trim() || undefined,
    });
    setTitle('');
    setTargetStr('');
    setDeadline('');
    setShowNew(false);
  };

  const handleSaveContribution = (goalId: string) => {
    const amount = Number(contribStr);
    if (!amount || amount <= 0) return;
    onContributeGoal(goalId, amount, activeUser);
    setContribStr('');
    setContributingId(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Metas compartidas</Text>
          <Text style={styles.subtitle}>
            Mayetezi y Sebastián sincronizados en NodeR
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowNew((v) => !v)}
          style={styles.addBtn}
        >
          <Text style={styles.addBtnText}>
            {showNew ? 'Cerrar' : 'Nueva meta'}
          </Text>
        </TouchableOpacity>
      </View>

      {showNew && (
        <View style={styles.formBox}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Meta (ej. Viaje, Mueble sala, Fondo casa)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />
          <View style={styles.rowGap}>
            <TextInput
              value={targetStr}
              onChangeText={setTargetStr}
              keyboardType="numeric"
              placeholder="Objetivo $"
              placeholderTextColor={WARM_THEME.colors.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={deadline}
              onChangeText={setDeadline}
              placeholder="Fecha (opcional)"
              placeholderTextColor={WARM_THEME.colors.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
          </View>
          <View style={styles.chipsRow}>
            {(['Ahorro', 'Hogar', 'Viajes', 'Proyecto'] as const).map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.chip, category === cat && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    category === cat && styles.chipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={handleCreate} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Guardar meta compartida</Text>
          </TouchableOpacity>
        </View>
      )}

      {goals.length === 0 ? (
        <Text style={styles.emptyText}>
          Todavía no hay metas creadas. Tocá "Nueva meta" para empezar una juntos.
        </Text>
      ) : (
        <View style={styles.list}>
          {goals.map((g) => {
            const sum = calculateGoalSummary(g);
            const isContributing = contributingId === g.id;
            return (
              <View key={g.id} style={styles.goalRow}>
                <View style={styles.goalTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.goalTitle}>{g.title}</Text>
                    <Text style={styles.goalMeta}>
                      {g.category}
                      {g.deadlineLabel ? ` — ${g.deadlineLabel}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.goalPct}>{sum.percentage}%</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${sum.percentage}%` },
                    ]}
                  />
                </View>

                <View style={styles.splitRow}>
                  <Text style={styles.splitText}>
                    Mayetezi: ${sum.byMayetezi.toLocaleString('es-MX')}
                  </Text>
                  <Text style={styles.splitText}>
                    Sebastián: ${sum.bySebastian.toLocaleString('es-MX')}
                  </Text>
                  <Text style={styles.splitTotal}>
                    ${sum.totalSaved.toLocaleString('es-MX')} / $
                    {g.targetAmount.toLocaleString('es-MX')}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    onPress={() =>
                      setContributingId(isContributing ? null : g.id)
                    }
                    style={styles.contribToggle}
                  >
                    <Text style={styles.contribToggleText}>
                      {isContributing ? 'Cancelar' : `Aportar como ${activeUser}`}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => onDeleteGoal(g.id)}>
                    <Text style={styles.deleteText}>Quitar</Text>
                  </TouchableOpacity>
                </View>

                {isContributing && (
                  <View style={styles.rowGap}>
                    <TextInput
                      value={contribStr}
                      onChangeText={setContribStr}
                      keyboardType="numeric"
                      placeholder="Monto del aporte $"
                      placeholderTextColor={WARM_THEME.colors.textMuted}
                      style={[styles.input, { flex: 1 }]}
                    />
                    <TouchableOpacity
                      onPress={() => handleSaveContribution(g.id)}
                      style={styles.saveSmallBtn}
                    >
                      <Text style={styles.saveBtnText}>Sumar</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  formBox: {
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 8,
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chipActive: {
    backgroundColor: WARM_THEME.colors.primary,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  saveBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveSmallBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 13,
    color: WARM_THEME.colors.textSecondary,
  },
  list: {
    gap: 14,
  },
  goalRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
    gap: 8,
  },
  goalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  goalMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
  },
  goalPct: {
    fontSize: 14,
    fontWeight: '900',
    color: WARM_THEME.colors.primary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 4,
  },
  splitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
  },
  splitText: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
  },
  splitTotal: {
    fontSize: 11,
    color: WARM_THEME.colors.textPrimary,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contribToggle: {
    backgroundColor: WARM_THEME.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  contribToggleText: {
    fontSize: 11,
    fontWeight: '800',
    color: WARM_THEME.colors.primary,
  },
  deleteText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textMuted,
  },
});
