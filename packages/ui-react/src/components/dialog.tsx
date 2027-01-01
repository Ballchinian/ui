import {
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useId,
  useRef,
} from "react";

export type DialogProps = {
  title: string;
  children: ReactNode;
  isOpen: boolean;
  /** Runs on Escape too. Set `isOpen` to false here, or the pop-up stays open. */
  onClose: () => void;
};

export function Dialog({ title, children, isOpen, onClose }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, [isOpen]);

  function askToClose(event: SyntheticEvent) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    onClose();
  }

  // A form with method="dialog" closes it without asking the site.
  function tellSite(event: SyntheticEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    if (isOpen && !event.currentTarget.open) onClose();
  }

  return (
    <dialog
      aria-labelledby={titleId}
      className="ui-dialog"
      ref={dialog}
      onCancel={askToClose}
      onClose={tellSite}
    >
      {isOpen && (
        <>
          <h2 className="ui-dialog-title" id={titleId}>
            {title}
          </h2>
          {children}
        </>
      )}
    </dialog>
  );
}
