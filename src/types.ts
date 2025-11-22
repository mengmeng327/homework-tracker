export enum TaskCategory {
  SCHOOL = '学校作业',
  HOME = '家庭作业',
}

export enum RewardType {
  EARN = 'EARN',
  SPEND = 'SPEND',
  BONUS = 'BONUS',
}

export interface TaskRule {
  id: string;
  title: string;
  category: TaskCategory;
  basePoints: number;
  description?: string;
  // Specific logic flags
  hasTimeBonus?: boolean; // For "before 8pm"
  timeBonusPoints?: number;
  isDurationBased?: boolean; // For piano/reading
  durationOptions?: { label: string; points: number }[]; 
  subTasks?: { id: string; label: string; points: number }[]; // For RAZ/Quanling (Video vs HW)
}

export interface Transaction {
  id: string;
  taskId?: string; // ID of the task or subtask associated with this transaction
  date: string; // ISO date string
  timestamp: number;
  amount: number; // Positive or negative
  description: string;
  type: RewardType;
}

export interface DailySummary {
  date: string;
  totalPoints: number;
}