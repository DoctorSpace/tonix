import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './App';
import { ExercisesPage } from './pages/ExercisesPage';
import { InventoryPage } from './pages/InventoryPage';
import { PlanPage } from './pages/PlanPage';
import { ReportPage } from './pages/ReportPage';
import { TodayPage } from './pages/TodayPage';
import { WorkoutPage } from './pages/WorkoutPage';

export function Router() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="workout/:habitId" element={<WorkoutPage />} />
          <Route path="plan/:habitId" element={<PlanPage />} />
          <Route path="report" element={<ReportPage />} />
          <Route path="exercises" element={<ExercisesPage />} />
          <Route path="settings" element={<InventoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
