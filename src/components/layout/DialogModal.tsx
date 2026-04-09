import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  isOpen: boolean;
  onClose?: () => void;
  children: ReactNode;
}

const DialogModal = ({ isOpen = false, onClose, children }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal(); // Opens the backdrop and traps focus
    } else {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose} // Handles the 'Escape' key
      onClick={(e) => e.target === dialogRef.current && onClose?.()} // Closes on backdrop click
      className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 backdrop:backdrop-blur max-w-lg w-full bg-transparent rounded-xl shadow-xl text-zinc-800"
    >
      <div className="relative bg-zinc-100 p-6 w-full">
        <button
          className="absolute top-4 right-4 p-2 rounded hover:bg-zinc-300 cursor-pointer duration-200"
          onClick={onClose}
        >
          <X size={16}/>
        </button>
        {children}
      </div>
    </dialog>
  );
};

export default DialogModal;
