import {
  calculateGoalSummary,
  isAllowedHomeUser,
  SharedGoal,
} from './shared-goals.service';

describe('SharedGoalsService & HomeUser Access Control', () => {
  it('permite exclusivamente a Mayetezi y Sebastián', () => {
    expect(isAllowedHomeUser('Mayetezi')).toBe(true);
    expect(isAllowedHomeUser('Sebastián')).toBe(true);
    expect(isAllowedHomeUser('Sofi')).toBe(false);
    expect(isAllowedHomeUser('Invitado')).toBe(false);
  });

  it('calcula correctamente los aportes separados de Mayetezi y Sebastián y el porcentaje', () => {
    const goal: SharedGoal = {
      id: 'g-1',
      title: 'Viaje a la playa',
      category: 'Viajes',
      targetAmount: 10000,
      contributions: [
        { id: 'c1', by: 'Mayetezi', amount: 3000, dateLabel: 'Hoy' },
        { id: 'c2', by: 'Sebastián', amount: 4500, dateLabel: 'Hoy' },
      ],
      completed: false,
    };

    const summary = calculateGoalSummary(goal);
    expect(summary.totalSaved).toBe(7500);
    expect(summary.byMayetezi).toBe(3000);
    expect(summary.bySebastian).toBe(4500);
    expect(summary.remaining).toBe(2500);
    expect(summary.percentage).toBe(75);
  });

  it('limita el porcentaje a 100% y restante a 0 cuando superan la meta', () => {
    const goal: SharedGoal = {
      id: 'g-2',
      title: 'Fondo de emergencia',
      category: 'Ahorro',
      targetAmount: 5000,
      contributions: [
        { id: 'c1', by: 'Mayetezi', amount: 3000, dateLabel: 'Hoy' },
        { id: 'c2', by: 'Sebastián', amount: 3000, dateLabel: 'Hoy' },
      ],
      completed: true,
    };

    const summary = calculateGoalSummary(goal);
    expect(summary.totalSaved).toBe(6000);
    expect(summary.remaining).toBe(0);
    expect(summary.percentage).toBe(100);
  });
});
