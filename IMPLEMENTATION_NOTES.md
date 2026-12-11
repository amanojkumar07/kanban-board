# Implementation Notes — TaskFlow Kanban Board

## 1. Overall Architecture
TaskFlow follows a modular, feature-sliced React + TypeScript architecture:
- **Presentation & Layout (`src/components/layout/`)**: `DashboardLayout`, `Sidebar`, `Header`, and `PlaceholderSectionView` provide the SaaS workspace shell.
- **Reusable Domain Core (`src/components/kanban/`)**: `KanbanBoard` and its subcomponents (`KanbanColumn`, `TaskCard`, `TaskModal`, `TaskDetails`, `MoveTaskMenu`, `BoardFilters`, `BoardStats`) are completely decoupled from mock data and communicate solely through typed props and callbacks.
- **Design Primitives (`src/components/common/`)**: `Button`, `Input`, `Textarea`, `Select`, `Modal`, `EmptyState`, `LoadingState`, `ErrorState`, and `Toast`.
- **State & Persistence (`src/hooks/`)**: `useKanban` and `useTheme`.
- **Pure Business Logic (`src/utils/`)**: `taskValidation.ts` and `taskSorting.ts`.

## 2. Technology Choices
- **React 19 + TypeScript 7**: Strict compile-time guarantees (`verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`).
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: Zero-runtime utility styling with `@custom-variant dark` for instant light/dark theme switching.
- **dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`)**: Chosen over HTML5 native drag-and-drop because it supports pointer, touch, and keyboard sensors, accessible ARIA announcements, and smooth `DragOverlay` portals without mutating DOM nodes directly.
- **Vitest + React Testing Library**: Fast jsdom-based unit and integration testing with realistic user-event interactions.

## 3. Component Design
`KanbanBoard` accepts `columns`, `tasks`, `users`, `initialLoading`, `error`, and CRUD/move callbacks (`onTaskMove`, `onTaskCreate`, `onTaskUpdate`, `onTaskDelete`, `onRetry`). This inversion of control allows the same component to power both the `Website Redesign` and `Mobile App Development` datasets—or any future backend API—without modifying `KanbanBoard.tsx`.

## 4. State Management Approach
- `useKanban` maintains a `Record<string, Task[]>` keyed by `dataset.id`, backed by `localStorage` (`taskflow-tasks-v1-<datasetId>`).
- Moving a task (`moveTask`) atomically removes the task from its source column, inserts it at the target index in the destination column, re-indexes `order` values in both columns, and updates `progress` to `100%` when moved into `done`.
- Board statistics (`Total`, `Active`, `Completed`, `Progress %`) are derived dynamically from `tasks` in `BoardStats.tsx`, ensuring counts never drift from the actual task list.

## 5. Drag-and-Drop Implementation
- Configured `PointerSensor` (`distance: 5` activation constraint so clicks on cards/buttons still fire normally), `TouchSensor` (`delay: 150, tolerance: 5`), and `KeyboardSensor` (`sortableKeyboardCoordinates`).
- Used `closestCorners` collision detection so dropping onto either an empty column (`useDroppable`) or another card (`useSortable`) resolves reliably.
- Rendered a `DragOverlay` with `TaskCard isOverlay` for crisp visual elevation while dragging.

## 6. Keyboard Accessibility Implementation
- Every `TaskCard` includes a **Move** button (`MoveTaskMenu`) with `aria-haspopup="menu"`, `aria-expanded`, `role="menu"`, `role="menuitem"`, and `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard navigation.
- Every drag handle has `tabIndex={0}` and `aria-label="Drag task <ID>"` for `dnd-kit` keyboard dragging.
- `Modal` traps `Escape` key closure, sets `role="dialog"` and `aria-modal="true"`, and restores body scroll on unmount.

## 7. Validation & Error Handling
- `validateTaskData` checks:
  - Non-empty `id` matching `^[A-Z][A-Z0-9]{1,7}-\d{1,6}$`
  - Uniqueness of `id` across `existingTasks` (excluding `editingTaskId` during edits)
  - `title` (3–120 chars), `description` (min 8 chars), valid `columnId`, valid `priority`, valid `dueDate`, and `progress` in `0–100`.
- Inline `role="alert"` error messages prevent invalid submissions while preserving valid board state.

## 8. Loading, Empty & Error States
- **Loading**: `LoadingState` renders 4 skeleton columns matching the exact width and card proportions to prevent layout shift.
- **Empty**: `EmptyState` renders both at the board level (when 0 tasks exist) and inside any empty column (with an **Add Task** action).
- **Error**: `ErrorState` renders an accessible `role="alert"` panel with a **Retry** button.
- A dev-only **State Demo** panel (`import.meta.env.DEV`) lets reviewers toggle these states interactively.

## 9. Reusable Dataset Implementation
`BOARD_DATASETS` in `src/data/mockBoards.ts` defines two complete datasets (`Website Redesign` with 14 `WEB-*` tasks and `Mobile App Development` with 12 `MOB-*` tasks). Switching datasets swaps `columns`, `tasks`, `users`, `boardName`, `boardDescription`, and `taskIdPrefix` seamlessly.

## 10. Testing Strategy
- `taskValidation.test.ts` (6 tests): Form validation rules, duplicate ID prevention, edit ID preservation, progress bounds, and ID generation.
- `TaskCard.test.tsx` (3 tests): Card metadata rendering, keyboard Move Task menu interaction, edit/delete callbacks.
- `KanbanBoard.test.tsx` (8 tests): Column rendering, task distribution, create + invalid submission, edit, delete confirmation, keyboard movement, search/filter, loading/empty/error states, and second dataset reusability.

## 11. Challenges & Solutions
- **React Compiler / Oxlint Purity Rules**: Initial `TaskModal` used `useEffect` to sync form state on open, which triggered `react(set-state-in-effect)` and `react(purity)` warnings. Resolved by conditionally mounting `TaskModal` with a `key` prop and lazy-initializing `useState`.
- **jsdom Keystroke Timing in Integration Tests**: Default `userEvent.setup()` per-keystroke delays caused multi-field modal tests to exceed 5s; configuring `userEvent.setup({ delay: null })` stabilized all 17 tests to run cleanly.

## 12. Future Improvements
- Undo/Redo stack for task moves and deletions.
- Subtasks / checklists and inline comment threads in `TaskDetails`.
- Backend sync via REST/GraphQL or WebSockets with optimistic updates.
- Automated Playwright end-to-end tests for real-browser drag-and-drop and visual regression.
