import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { exercises as library, type Exercise, type Target } from './data/exercises';
import { changeSchedule, removeHabit, streakAfterWorkout } from './lib/date';
import { STORAGE_PREFIX, useLocalStorage } from './lib/storage';

export type Theme = 'light' | 'dark';

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  habitId?: string;
  weightKg: number;
  reps: number;
  completedAt: string;
}

export interface Habit {
  id: string;
  title: string;
  exerciseIds: string[];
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
}

export interface AppState {
  inventory: { dumbbells: number[] };
  habits: Habit[];
  sets: WorkoutSet[];
  settings: { theme: Theme };
  /** Упражнения, которые добавил пользователь */
  exercises: Exercise[];
}

type Action =
  | { type: 'addSet'; set: WorkoutSet }
  | { type: 'completeHabit'; id: string; day: string }
  | { type: 'setSchedule'; id: string; schedule: number[]; day: string }
  | { type: 'addHabit'; id: string }
  | { type: 'updateHabit'; id: string; changes: Partial<Pick<Habit, 'title' | 'exerciseIds' | 'targets'>> }
  | { type: 'removeHabit'; id: string; day: string }
  | { type: 'addExercise'; exercise: Exercise }
  | { type: 'removeExercise'; id: string }
  | { type: 'setDumbbells'; dumbbells: number[] }
  | { type: 'setSettings'; settings: Partial<AppState['settings']> }
  | { type: 'load'; state: AppState }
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
      exerciseIds: ['squat', 'romanian-deadlift', 'lunge', 'calf-raise', 'weighted-crunch'],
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

/** Дополняет данные прошлой версии: там у подходов не было тренировки, а упражнения не повторялись */
const restore = (saved: AppState): AppState => ({
  ...initialState,
  ...saved,
  sets: saved.sets.map((set) => ({
    ...set,
    habitId:
      set.habitId ?? saved.habits.find((habit) => habit.exerciseIds.includes(set.exerciseId))?.id,
  })),
});

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'addSet':
      return { ...state, sets: [...state.sets, action.set] };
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
        habits: changeSchedule(state.habits, action.id, action.schedule, action.day),
      };
    case 'addHabit':
      return {
        ...state,
        habits: [
          ...state.habits,
          { id: action.id, title: 'Новая тренировка', exerciseIds: [], schedule: [], streak: 0 },
        ],
      };
    case 'updateHabit':
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.id ? { ...habit, ...action.changes } : habit,
        ),
      };
    case 'removeHabit':
      return { ...state, habits: removeHabit(state.habits, action.id, action.day) };
    case 'addExercise':
      return { ...state, exercises: [...state.exercises, action.exercise] };
    case 'removeExercise':
      return {
        ...state,
        // Само упражнение остаётся ради истории в отчёте
        exercises: state.exercises.map((exercise) =>
          exercise.id === action.id ? { ...exercise, removed: true } : exercise,
        ),
        habits: state.habits.map((habit) => ({
          ...habit,
          exerciseIds: habit.exerciseIds.filter((id) => id !== action.id),
        })),
      };
    case 'setDumbbells':
      return { ...state, inventory: { dumbbells: action.dumbbells } };
    case 'setSettings':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'load':
      return restore(action.state);
    case 'reset':
      return initialState;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Встроенные и свои, включая удалённые */
  exercises: Exercise[];
  exerciseById: Map<string, Exercise>;
  saveFailed: boolean;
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

  const value = useMemo(() => {
    const exercises = [...library, ...state.exercises];
    const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    return { state, dispatch, exercises, exerciseById, saveFailed };
  }, [state, saveFailed]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp вызван вне AppProvider');
  return value;
}
