export type HomeUser = 'Mayetezi' | 'Sebastián';

export const ALLOWED_HOME_USERS: readonly HomeUser[] = ['Mayetezi', 'Sebastián'];

export function isAllowedHomeUser(value: string): value is HomeUser {
  return value === 'Mayetezi' || value === 'Sebastián';
}

export type GoalCategory = 'Ahorro' | 'Hogar' | 'Viajes' | 'Proyecto';

export interface GoalContribution {
  id: string;
  by: HomeUser;
  amount: number;
  note?: string;
  dateLabel: string;
}

export interface SharedGoal {
  id: string;
  title: string;
  category: GoalCategory;
  targetAmount: number;
  contributions: GoalContribution[];
  deadlineLabel?: string;
  completed: boolean;
}

export interface GoalSummary {
  totalSaved: number;
  byMayetezi: number;
  bySebastian: number;
  remaining: number;
  percentage: number;
}

export function calculateGoalSummary(goal: SharedGoal): GoalSummary {
  let byMayetezi = 0;
  let bySebastian = 0;

  for (const c of goal.contributions) {
    if (c.by === 'Mayetezi') byMayetezi += c.amount;
    if (c.by === 'Sebastián') bySebastian += c.amount;
  }

  const totalSaved = byMayetezi + bySebastian;
  const target = Math.max(1, goal.targetAmount);
  const remaining = Math.max(0, goal.targetAmount - totalSaved);
  const percentage = Math.min(100, Math.round((totalSaved / target) * 100));

  return {
    totalSaved,
    byMayetezi,
    bySebastian,
    remaining,
    percentage,
  };
}
