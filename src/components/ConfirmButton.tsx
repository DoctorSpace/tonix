import { useId, useRef, type ReactNode } from 'react';

interface Props {
  label: string;
  /** Полное имя кнопки, если одинаковых подписей на странице несколько */
  ariaLabel?: string;
  className: string;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Действие нельзя отменить: кнопка в окне красная */
  danger?: boolean;
  onConfirm: () => void;
  children: ReactNode;
}

/** Кнопка, которая сначала переспрашивает в модальном окне */
export function ConfirmButton({
  label,
  ariaLabel,
  className,
  title,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  children,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  const confirm = () => {
    dialog.current!.close();
    onConfirm();
  };

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={ariaLabel}
        onClick={() => dialog.current!.showModal()}
      >
        {label}
      </button>
      <dialog ref={dialog} className="card" aria-labelledby={id} aria-describedby={`${id}-text`}>
        <div className="stack">
          <h2 id={id}>{title}</h2>
          <p id={`${id}-text`}>{children}</p>
          {/* Отмена первая: при открытии фокус встаёт на неё */}
          <div className="actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => dialog.current!.close()}
            >
              {cancelLabel}
            </button>
            <button type="button" className={danger ? 'button danger' : 'button'} onClick={confirm}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
