import { InventoryCard } from '../components/InventoryCard';
import { PlanEditor } from '../components/PlanEditor';
import { WorkoutPresets } from '../components/WorkoutPresets';

export function PlansPage() {
  return (
    <>
      <h1>План</h1>
      <div className="split">
        <PlanEditor />
        <div className="stack">
          <InventoryCard />
          <WorkoutPresets />
        </div>
      </div>
    </>
  );
}
