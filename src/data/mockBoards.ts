import type { BoardDataset, KanbanColumn } from '../types/board';
import { mobileAppTasks, websiteRedesignTasks } from './mockTasks';
import { mockUsers } from './mockUsers';

export const DEFAULT_COLUMNS: KanbanColumn[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    description: 'Upcoming & triaged ideas',
    accentColor: 'bg-slate-400',
  },
  {
    id: 'todo',
    title: 'To Do',
    description: 'Ready for sprint pickup',
    accentColor: 'bg-sky-500',
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    description: 'Actively being worked on',
    accentColor: 'bg-indigo-500',
  },
  {
    id: 'done',
    title: 'Done',
    description: 'Completed & verified',
    accentColor: 'bg-emerald-500',
  },
];

export const BOARD_DATASETS: BoardDataset[] = [
  {
    id: 'website-redesign',
    name: 'Website Redesign',
    description:
      'Q4 marketing site overhaul featuring a new design system, WCAG 2.2 accessibility, and sub-1.4s LCP performance.',
    taskIdPrefix: 'WEB',
    columns: DEFAULT_COLUMNS,
    tasks: websiteRedesignTasks,
    users: mockUsers,
  },
  {
    id: 'mobile-app',
    name: 'Mobile App Development',
    description:
      'Cross-platform iOS & Android companion app with offline SQLite sync, biometric lock, and gesture workflows.',
    taskIdPrefix: 'MOB',
    columns: DEFAULT_COLUMNS,
    tasks: mobileAppTasks,
    users: mockUsers,
  },
];
