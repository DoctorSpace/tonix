import type { Habit } from '../state';

/** План по порядку: одиночное упражнение — блок из одного, суперсет — из нескольких */
export function blocksOf({
  exerciseIds,
  supersets = [],
}: Pick<Habit, 'exerciseIds' | 'supersets'>) {
  const blocks: string[][] = [];
  for (const id of exerciseIds) {
    if (blocks.some((block) => block.includes(id))) continue;
    const group = supersets.find((ids) => ids.includes(id)) ?? [id];
    blocks.push(exerciseIds.filter((item) => group.includes(item)));
  }
  return blocks;
}

export const planOf = (blocks: string[][]) => ({
  exerciseIds: blocks.flat(),
  supersets: blocks.filter((block) => block.length > 1),
});

/** Суперсет встаёт на место первого из выбранных упражнений */
export function joinBlocks(blocks: string[][], ids: string[]) {
  const joined = blocks.flat().filter((id) => ids.includes(id));
  const at = blocks.findIndex((block) => block.includes(joined[0]));
  const rest = blocks.map((block) => block.filter((id) => !ids.includes(id)));
  return rest.toSpliced(at, 0, joined).filter((block) => block.length > 0);
}

export const move = <T>(items: T[], from: number, to: number) =>
  items.toSpliced(from, 1).toSpliced(to, 0, items[from]);

/** В суперсете подходы чередуются: следующим идёт упражнение, которое отстало */
export function nextInPlan<T extends { done: number; target: { sets: number } }>(blocks: T[][]) {
  const left = blocks
    .map((block) => block.filter(({ done, target }) => done < target.sets))
    .find((block) => block.length > 0);
  return left?.reduce((next, item) => (item.done < next.done ? item : next));
}
