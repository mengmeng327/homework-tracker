import { TaskCategory, TaskRule } from './types';
import { BookOpen, PenTool, Calculator, Music, Video, Clock, Smile } from 'lucide-react';

export const TASK_RULES: TaskRule[] = [
  // School Tasks
  {
    id: 'chinese_school',
    title: '语文',
    category: TaskCategory.SCHOOL,
    basePoints: 3,
    hasTimeBonus: true,
    timeBonusPoints: 2,
    description: '完成基础3分，8点前完成+2分'
  },
  {
    id: 'math_school',
    title: '数学',
    category: TaskCategory.SCHOOL,
    basePoints: 3,
    hasTimeBonus: true,
    timeBonusPoints: 2,
    description: '完成基础3分，8点前完成+2分'
  },
  {
    id: 'calc_school',
    title: '口算',
    category: TaskCategory.SCHOOL,
    basePoints: 3,
    hasTimeBonus: true,
    timeBonusPoints: 2,
    description: '完成基础3分，8点前完成+2分'
  },
  {
    id: 'reading_school',
    title: '阅读打卡',
    category: TaskCategory.SCHOOL,
    basePoints: 5,
    description: '阅读书籍超过30分钟',
  },
  
  // Home Tasks
  {
    id: 'english_home',
    title: '英语打卡',
    category: TaskCategory.HOME,
    basePoints: 3,
  },
  {
    id: 'writing_home',
    title: '写字',
    category: TaskCategory.HOME,
    basePoints: 3,
  },
  {
    id: 'literacy_home',
    title: '5分钟语文素养',
    category: TaskCategory.HOME,
    basePoints: 3, // Assumed 3 based on context, though not explicitly sized in list but grouped with others
  },
  {
    id: 'raz_home',
    title: '单词 / RAZ',
    category: TaskCategory.HOME,
    basePoints: 0, // Composite
    subTasks: [
      { id: 'raz_video', label: '看视频', points: 2 },
      { id: 'raz_hw', label: '课后作业', points: 3 },
    ]
  },
  {
    id: 'xueersi_home',
    title: '学而思',
    category: TaskCategory.HOME,
    basePoints: 5,
  },
  {
    id: 'quanling_home',
    title: '泉灵语文',
    category: TaskCategory.HOME,
    basePoints: 0,
    subTasks: [
      { id: 'ql_video', label: '看视频', points: 5 },
      { id: 'ql_hw', label: '课后作业', points: 5 },
    ]
  },
  {
    id: 'piano_home',
    title: '钢琴练习',
    category: TaskCategory.HOME,
    basePoints: 0,
    isDurationBased: true,
    durationOptions: [
      { label: '<10分钟', points: 2 },
      { label: '10-20分钟', points: 4 },
      { label: '20-30分钟', points: 6 },
    ]
  }
];

export const STORAGE_KEY = 'star_achiever_data_v1';
