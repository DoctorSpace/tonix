import type { Exercise } from '../data/exercises';
import { useApp } from '../state';
import { ConfirmButton } from './ConfirmButton';

interface Props {
  exercise: Exercise;
  label: string;
  className: string;
}

export function RemoveExercise({ exercise: { id, name }, label, className }: Props) {
  const { dispatch } = useApp();
  return (
    <ConfirmButton
      label={label}
      ariaLabel={`${label}: ${name}`}
      className={className}
      title="Удалить упражнение?"
      confirmLabel="Удалить"
      cancelLabel="Отмена"
      danger
      onConfirm={() => dispatch({ type: 'removeExercise', id })}
    >
      «{name}» исчезнет из всех тренировок, вернуть его не получится. Записанные подходы останутся в
      отчёте.
    </ConfirmButton>
  );
}
