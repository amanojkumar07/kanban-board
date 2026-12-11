# TaskFlow — Advanced Kanban Board

A production-quality, accessible, and reusable Kanban Board application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **dnd-kit**, and **Vitest + React Testing Library**.

---

## Features

- **Drag-and-Drop (`dnd-kit`)**: Reorder tasks within a column or move cards across **Backlog**, **To Do**, **In Progress**, and **Done** with `DragOverlay` visual feedback, drop-target highlighting, and pointer + touch + keyboard sensors.
- **Keyboard-Accessible Card Movement**:
  - Dedicated **Move** button on every card (`MoveTaskMenu`) with `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard navigation.
  - `dnd-kit` `KeyboardSensor` on each card's drag handle (`Space`/`Enter` + Arrow keys).
  - Full focus-visible rings, ARIA labels, and `Escape` to close modals/menus.
- **Full Task CRUD & Validation**:
  - Create, view details, edit, quick-update, and delete tasks (with confirmation modal).
  - Validates required fields, enforces `PREFIX-123` ID format, prevents duplicate task IDs, and validates progress (`0–100`).
- **Search, Filtering & Sorting**:
  - Real-time search across task IDs, titles, descriptions, and labels.
  - Filter by **Priority** (`Low`, `Medium`, `High`, `Critical`) and **Assignee**.
  - Sort by **Manual Order**, **Priority**, or **Due Date**.
- **Reusable Dataset-Agnostic Architecture**:
  - `KanbanBoard` accepts typed props (`columns`, `tasks`, `users`, `initialLoading`, `error`, `onTaskMove`, `onTaskCreate`, `onTaskUpdate`, `onTaskDelete`, `onRetry`).
  - Built-in dataset switcher between **Dataset 1: Website Redesign** (14 tasks) and **Dataset 2: Mobile App Development** (12 tasks).
- **Application States & Persistence**:
  - Skeleton **Loading**, per-column & board **Empty**, **Error** with Retry, and **Invalid Input** states.
  - Development-only **State Demo** bar to simulate Loading, Empty, and Error states on demand.
  - Automatic `localStorage` persistence for tasks, active dataset, and light/dark theme.
- **Responsive Dark/Light SaaS UI**:
  - Linear/Notion/Jira-inspired design with indigo/violet accents, collapsible mobile sidebar, horizontal column scrolling on smaller viewports, and toast notifications.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript 7 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Testing | Vitest + React Testing Library + `@testing-library/user-event` |
| Linting | Oxlint |

---

## Project Architecture

```text
src/
  components/
    common/
      Button.tsx          # Reusable button with variants and sizes
      EmptyState.tsx      # Empty state card with optional action
      ErrorState.tsx      # Error alert with Retry button
      Input.tsx           # Accessible Input & Textarea with inline errors
      LoadingState.tsx    # Skeleton loaders for 4 columns
      Modal.tsx           # Accessible dialog (Escape, backdrop, focus)
      Select.tsx          # Accessible select dropdown
      Toast.tsx           # ARIA-live toast notifications
    kanban/
      BoardFilters.tsx    # Search, priority/assignee filters, sort selector
      BoardStats.tsx      # Board title, team avatars, task counters, progress bar
      KanbanBoard.tsx     # Standalone reusable Kanban board + DndContext
      KanbanColumn.tsx    # Droppable column + SortableContext
      MoveTaskMenu.tsx    # Keyboard-accessible column transfer menu
      TaskCard.tsx        # Sortable task card with metadata & actions
      TaskDetails.tsx     # Task inspector modal with inline quick-edits
      TaskModal.tsx       # Create/Edit task modal with validation
    layout/
      DashboardLayout.tsx # Sidebar + Header + main content shell
      Header.tsx          # Breadcrumbs, search, notifications, theme, Add Task
      PlaceholderSectionView.tsx # Meaningful views for secondary nav items
      Sidebar.tsx         # Responsive workspace navigation + user profile
  data/
    mockBoards.ts         # DEFAULT_COLUMNS & BOARD_DATASETS (2 synthetic datasets)
    mockTasks.ts          # websiteRedesignTasks (14) & mobileAppTasks (12)
    mockUsers.ts          # 6 fictional team members
  hooks/
    useKanban.ts          # Dataset switching, CRUD, moveTask, localStorage sync
    useTheme.ts           # Light/Dark theme persistence
  types/
    board.ts              # KanbanColumn, BoardDataset, KanbanBoardProps
    task.ts               # Task, TaskPriority, SortOption, TaskFormData
    user.ts               # User
  utils/
    taskSorting.ts        # filterTasks, sortTasks, formatDueDate, isTaskOverdue
    taskValidation.ts     # validateTaskData, generateNextTaskId
  tests/
    setup.ts
    KanbanBoard.test.tsx
    TaskCard.test.tsx
    taskValidation.test.ts
  App.tsx
  main.tsx
  index.css
```

---

## Getting Started

### Prerequisites

- Node.js 20+ and npm 10+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Testing

```bash
npm test
```

Run in watch mode:

```bash
npm run test:watch
```

### Typecheck, Lint & Production Build

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Preview production build locally:

```bash
npm run preview
```

---

## Reusable Component API (`KanbanBoard`)

`src/components/kanban/KanbanBoard.tsx` is decoupled from any specific dataset and can be embedded in any React application:

```tsx
<KanbanBoard
  columns={columns}
  tasks={tasks}
  users={users}
  initialLoading={false}
  error={null}
  boardName="Website Redesign"
  boardDescription="Q4 marketing site overhaul..."
  taskIdPrefix="WEB"
  onTaskMove={(taskId, targetColumnId, newIndex) => {}}
  onTaskCreate={(newTask) => {}}
  onTaskUpdate={(taskId, updates) => {}}
  onTaskDelete={(taskId) => {}}
  onRetry={() => {}}
/>
```

### Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `columns` | `KanbanColumn[]` | Yes | Column definitions rendered left-to-right |
| `tasks` | `Task[]` | Yes | Array of tasks distributed by `columnId` |
| `users` | `User[]` | Yes | Team members for assignment and filtering |
| `onTaskMove` | `(taskId, targetColumnId, newIndex?) => void` | Yes | Callback when a card is moved |
| `onTaskCreate` | `(task: Task) => void` | Yes | Callback when a new task is created |
| `onTaskUpdate` | `(taskId: string, updates: Partial<Task>) => void` | Yes | Callback when a task is updated |
| `onTaskDelete` | `(taskId: string) => void` | Yes | Callback when a task is deleted |
| `initialLoading` | `boolean` | No | Renders skeleton columns when `true` |
| `error` | `string \| null` | No | Renders `ErrorState` when non-null |
| `onRetry` | `() => void` | No | Retry handler for `ErrorState` |
| `boardName` | `string` | No | Board title in `BoardStats` |
| `boardDescription` | `string` | No | Board subtitle in `BoardStats` |
| `taskIdPrefix` | `string` | No | Prefix for auto-generated task IDs |

---

## Keyboard Interaction Instructions

1. **Move Task Menu (Recommended Keyboard Alternative)**:
   - Press `Tab` to focus the **Move** button on any task card (`aria-label="Move task <ID>: <Title>"`).
   - Press `Enter` or `Space` to open the column menu.
   - Use `ArrowUp` / `ArrowDown` to highlight **Backlog**, **To Do**, **In Progress**, or **Done**.
   - Press `Enter` to move the card immediately, or `Escape` to cancel.
2. **dnd-kit Keyboard Dragging**:
   - Focus the grip handle (`aria-label="Drag task <ID>"`).
   - Press `Space` or `Enter` to pick up the card, use `Arrow` keys to move across positions/columns, and press `Space` or `Enter` to drop (`Escape` to cancel).
3. **Modals & Dialogs**:
   - Press `Escape` or click the backdrop to close any open modal.

---

## Mock Data & Reusability

All data is 100% synthetic and stored in `src/data/`:
- **Dataset 1 — Website Redesign (`WEB-101` to `WEB-114`)**: 14 tasks covering IA audit, Figma tokens, pricing table, WCAG 2.2 audit, and CSP security headers.
- **Dataset 2 — Mobile App Development (`MOB-201` to `MOB-212`)**: 12 tasks covering Expo EAS CI/CD, biometric lock, offline SQLite sync, push deep-linking, and iOS widgets.

Use the **Dataset** switcher bar above the board to swap datasets at runtime without page reload.

---

## Screenshots

> To capture live screenshots, start the app with `npm run dev` and open `http://localhost:5173` across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports in both light and dark themes.

---

## Deployment (Vercel)

The repository includes `vercel.json` preconfigured for Vite SPA hosting:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: None required

### Deploy via Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

Or import the GitHub repository directly in the Vercel dashboard — it will auto-detect `vercel.json` and deploy with zero configuration.
