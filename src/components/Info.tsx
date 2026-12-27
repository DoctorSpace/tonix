import { useRef, type ReactNode } from 'react';
import { Icon } from './icons';

const GAP = 8;
const HEADER_HEIGHT = 60;
const NAV_HEIGHT = 64;

interface Props {
  label: string;
  /** Своя кнопка вместо значка: окно встаёт справа от неё и не закрывает соседние строки списка */
  trigger?: ReactNode;
  children: ReactNode;
}

export function Info({ label, trigger, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  // Окно не заходит под шапку и нижние вкладки
  const place = () => {
    const { top, height } = root.current!.getBoundingClientRect();
    const start = trigger ? top : top + height;
    const lowest = innerHeight - NAV_HEIGHT - GAP - card.current!.offsetHeight;
    card.current!.style.top = `${Math.max(HEADER_HEIGHT + GAP, Math.min(start, lowest)) - top}px`;
  };

  return (
    <div
      ref={root}
      className={trigger ? 'info beside' : 'info'}
      onPointerEnter={place}
      onFocus={place}
    >
      <button type="button" className={trigger ? 'bare' : 'icon-button'} aria-label={label}>
        {trigger ?? <Icon name="info" />}
      </button>
      <div ref={card} className="card">
        {children}
      </div>
    </div>
  );
}
