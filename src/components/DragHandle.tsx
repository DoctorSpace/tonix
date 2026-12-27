import type { PointerEvent } from 'react';
import { Icon } from './icons';

/** Ближе к краю экрана страница прокручивается сама; сверху запас на шапку и кнопки */
const EDGE = 140;
const SCROLL_STEP = 10;

interface Props {
  /** Номера берутся из data-index строк списка */
  onMove: (from: number, to: number) => void;
}

/** Для мыши и пальца. С клавиатуры порядок меняют стрелки рядом */
export function DragHandle({ onMove }: Props) {
  const start = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const handle: HTMLElement = e.currentTarget;
    const item = handle.closest('li')!;
    const list = item.parentElement!;
    const rows = ([...list.children] as HTMLElement[]).map((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return { element, top: top + scrollY, bottom: bottom + scrollY };
    });
    const from = rows.findIndex(({ element }) => element === item);
    const own = rows[from];
    const { marginTop, marginBottom } = getComputedStyle(item);
    const height = own.bottom - own.top + parseFloat(marginTop) + parseFloat(marginBottom);
    const startY = e.clientY;
    const startScroll = scrollY;
    const listeners = new AbortController();
    let y = startY;
    let to = from;
    let frame = 0;

    // Порядок в DOM меняется только в конце: перестановка строки оборвала бы захват указателя
    const place = () => {
      const offset = Math.min(
        Math.max(y - startY + scrollY - startScroll, rows[0].top - own.top),
        rows[rows.length - 1].bottom - own.bottom,
      );
      item.style.translate = `0 ${offset}px`;
      to = from;
      rows.forEach(({ element, top, bottom }, i) => {
        if (i === from) return;
        const middle = (top + bottom) / 2;
        const up = i > from && own.bottom + offset > middle;
        const down = i < from && own.top + offset < middle;
        if (up) to += 1;
        if (down) to -= 1;
        element.style.translate = up ? `0 ${-height}px` : down ? `0 ${height}px` : '';
      });
    };

    const stop = (commit: boolean) => {
      cancelAnimationFrame(frame);
      listeners.abort();
      list.classList.remove('sorting');
      item.classList.remove('dragged');
      for (const { element } of rows) element.style.translate = '';
      if (commit && to !== from) {
        onMove(Number(item.dataset.index), Number(rows[to].element.dataset.index));
      }
    };

    const tick = () => {
      if (!handle.isConnected) return stop(false);
      // Дальше краёв списка не крутим
      const above = rows[0].top - scrollY < EDGE;
      const below = rows[rows.length - 1].bottom - scrollY > innerHeight - EDGE;
      if (above && y < EDGE && y < startY) scrollBy(0, -SCROLL_STEP);
      if (below && y > innerHeight - EDGE && y > startY) scrollBy(0, SCROLL_STEP);
      place();
      frame = requestAnimationFrame(tick);
    };

    const { signal } = listeners;
    handle.setPointerCapture(e.pointerId);
    handle.addEventListener('pointermove', (event) => (y = event.clientY), { signal });
    handle.addEventListener(
      'pointerup',
      (event) => {
        y = event.clientY;
        place();
        stop(true);
      },
      { signal },
    );
    handle.addEventListener('lostpointercapture', () => stop(false), { signal });
    addEventListener('keydown', (event) => event.key === 'Escape' && stop(false), { signal });
    list.classList.add('sorting');
    item.classList.add('dragged');
    tick();
  };

  return (
    <span
      className="icon-button handle"
      title="Перетащить"
      aria-hidden="true"
      onPointerDown={start}
    >
      <Icon name="drag" />
    </span>
  );
}
