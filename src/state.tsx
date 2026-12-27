import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { exercises as library, type Exercise, type Target } from './data/exercises';
import type { WorkoutPreset } from './data/workouts';
import { changeSchedule, removeHabit, streakAfterWorkout } from './lib/date';
import { isSame, mergeState, type SyncedState } from './lib/merge';
import { STORAGE_PREFIX, useLocalStorage } from './lib/storage';
import { useDrive } from './lib/useDrive';

export type Theme = 'light' | 'dark';

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  habitId?: string;
  weightKg: number;
  /** 0 — подход пропущен */
  reps: number;
  completedAt: string;
  /** Упражнения суперсета через «+»: план потом могут поменять, а в отчёте он останется */
  superset?: string;
  updatedAt?: string;
  /** Удалённый подход остаётся в данных, иначе он вернулся бы с Google Drive */
  removed?: boolean;
}

export interface Habit {
  id: string;
  title: string;
  exerciseIds: string[];
  /** Группы упражнений, подходы которых чередуются */
  supersets?: string[][];
  /** Подходы и повторения, если они отличаются от значений упражнения */
  targets?: Record<string, Target>;
  /** Дни недели 0..6, 0 — воскресенье */
  schedule: number[];
  /** День смены расписания: более ранние дни пропуском не считаются */
  scheduledSince?: string;
  /** Длина общей серии на момент lastCompleted */
  streak: number;
  /** Локальный день YYYY-MM-DD */
  lastCompleted?: string;
  /** Удалённая тренировка остаётся в данных: на ней может держаться серия */
  removed?: boolean;
  /** Последняя правка плана; завершённая тренировка его не меняет */
  updatedAt?: string;
}

export type WeightKind = 'dumbbells' | 'kettlebells';

export interface AppState {
  /** В данных прошлых версий гирь нет */
  inventory: { dumbbells: number[]; kettlebells?: number[]; updatedAt?: string };
  habits: Habit[];
  sets: WorkoutSet[];
  settings: { theme: Theme };
  /** Упражнения, которые добавил пользователь */
  exercises: Exercise[];
  /** Когда дневник стёрли: более старые записи с других устройств не возвращаются */
  resetAt?: string;
}

type Action =
  | { type: 'addSet'; set: WorkoutSet }
  | { type: 'updateSet'; id: string; changes: Partial<Pick<WorkoutSet, 'weightKg' | 'reps' | 'removed'>> }
  | { type: 'completeHabit'; id: string; day: string }
  | { type: 'setSchedule'; id: string; schedule: number[]; day: string }
  | { type: 'addHabit'; id: string; workout?: WorkoutPreset }
  | { type: 'updateHabit'; id: string; changes: Partial<Pick<Habit, 'title' | 'exerciseIds' | 'supersets' | 'targets'>> }
  | { type: 'removeHabit'; id: string; day: string }
  | { type: 'addExercise'; exercise: Exercise }
  | { type: 'removeExercise'; id: string }
  | { type: 'setWeights'; kind: WeightKind; weights: number[] }
  | { type: 'setSettings'; settings: Partial<AppState['settings']> }
  | { type: 'load'; state: AppState }
  | { type: 'merge'; remote: SyncedState }
  | { type: 'reset' };

const STATE_KEY = `${STORAGE_PREFIX}state`;

const initialState: AppState = {
  inventory: { dumbbells: [5, 10] },
  habits: [
    {
      id: 'a',
      title: 'Тренировка A',
      exerciseIds: ['bench-press', 'overhead-press', 'french-press', 'lateral-raise'],
      schedule: [1],
      streak: 0,
    },
    {
      id: 'b',
      title: 'Тренировка B',
      exerciseIds: ['bent-over-row', 'upright-row', 'biceps-curl', 'hammer-curl'],
      schedule: [3],
      streak: 0,
    },
    {
      id: 'c',
      title: 'Тренировка C',
      exerciseIds: ['squat', 'romanian-deadlift', 'lunge', 'calf-raise'],
      schedule: [5],
      streak: 0,
    },
  ],
  sets: [],
  exercises: [],
  settings: {
    theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  },
};

const retired = new Set(library.filter(({ removed }) => removed).map(({ id }) => id));

/**
 * Дополняет данные прошлой версии: там у подходов не было тренировки, а упражнения не повторялись.
 * Убирает из плана встроенные упражнения, которых больше нет
 */
const restore = (saved: AppState): AppState => ({
  ...initialState,
  ...saved,
  habits: saved.habits.map((habit) => ({
    ...habit,
    exerciseIds: habit.exerciseIds.filter((id) => !retired.has(id)),
  })),
  sets: saved.sets.map((set) => ({
    ...set,
    habitId:
      set.habitId ?? saved.habits.find((habit) => habit.exerciseIds.includes(set.exerciseId))?.id,
  })),
});

function reducer(state: AppState, action: Action): AppState {
  const updatedAt = new Date().toISOString();
  const touch = (habits: Habit[], id: string) =>
    habits.map((habit) => (habit.id === id ? { ...habit, updatedAt } : habit));

  switch (action.type) {
    case 'addSet':
      return { ...state, sets: [...state.sets, action.set] };
    case 'updateSet':
      return {
        ...state,
        sets: state.sets.map((set) =>
          set.id === action.id ? { ...set, ...action.changes, updatedAt } : set,
        ),
      };
    case 'completeHabit': {
      const streak = streakAfterWorkout(state.habits, action.day);
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.id ? { ...habit, streak, lastCompleted: action.day } : habit,
        ),
      };
    }
    case 'setSchedule':
      return {
        ...state,
        habits: touch(
          changeSchedule(state.habits, action.id, action.schedule, action.day),
          action.id,
        ),
      };
    case 'addHabit':
      return {
        ...state,
        habits: [
          ...state.habits,
          {
            id: action.id,
            title: 'Новая тренировка',
            exerciseIds: [],
            ...action.workout,
            schedule: [],
            streak: 0,
            updatedAt,
          },
        ],
      };
    case 'updateHabit':
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.id ? { ...habit, ...action.changes, updatedAt } : habit,
        ),
      };
    case 'removeHabit':
      return {
        ...state,
        habits: touch(removeHabit(state.habits, action.id, action.day), action.id),
      };
    case 'addExercise':
      return { ...state, exercises: [...state.exercises, { ...action.exercise, updatedAt }] };
    case 'removeExercise':
      return {
        ...state,
        // Само упражнение остаётся ради истории в отчёте
        exercises: state.exercises.map((exercise) =>
          exercise.id === action.id ? { ...exercise, removed: true, updatedAt } : exercise,
        ),
        habits: state.habits.map((habit) =>
          habit.exerciseIds.includes(action.id)
            ? {
                ...habit,
                exerciseIds: habit.exerciseIds.filter((id) => id !== action.id),
                updatedAt,
              }
            : habit,
        ),
      };
    case 'setWeights':
      return {
        ...state,
        inventory: { ...state.inventory, [action.kind]: action.weights, updatedAt },
      };
    case 'setSettings':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'load':
      return restore(action.state);
    case 'merge': {
      const merged = restore({
        ...state,
        ...mergeState(state, action.remote),
        settings: state.settings,
      });
      // Прежний объект не запускает новую синхронизацию
      return isSame(merged, state) ? state : merged;
    }
    case 'reset':
      return {
        ...initialState,
        inventory: { ...initialState.inventory, updatedAt },
        habits: initialState.habits.map((habit) => ({ ...habit, updatedAt })),
        resetAt: updatedAt,
      };
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Без удалённых подходов */
  sets: WorkoutSet[];
  /** Встроенные и свои, включая удалённые */
  exercises: Exercise[];
  exerciseById: Map<string, Exercise>;
  saveFailed: boolean;
  drive: ReturnType<typeof useDrive>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, save, saveFailed] = useLocalStorage(STATE_KEY, initialState);
  const [state, dispatch] = useReducer(reducer, saved, restore);

  useEffect(() => save(state), [state, save]);

  // Без этого вторая открытая вкладка затёрла бы подходы, записанные в первой
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STATE_KEY && e.newValue) {
        dispatch({ type: 'load', state: JSON.parse(e.newValue) as AppState });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const onRemote = useCallback((remote: SyncedState) => dispatch({ type: 'merge', remote }), []);
  const drive = useDrive(state, onRemote);

  const catalog = useMemo(() => {
    const exercises = [...library, ...state.exercises];
    const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    return { exercises, exerciseById };
  }, [state.exercises]);
  const sets = useMemo(() => state.sets.filter(({ removed }) => !removed), [state.sets]);
  return (
    <AppContext.Provider value={{ state, dispatch, sets, ...catalog, saveFailed, drive }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp вызван вне AppProvider');
  return value;
}
