import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import Sidebar from './Sidebar.jsx';

// Slide-in navigation for phones and tablets
export default function MobileMenu({ onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    // Close automatically if the window grows to desktop size
    const desktop = window.matchMedia('(min-width: 64rem)');
    const handleResize = (event) => event.matches && onClose();
    desktop.addEventListener('change', handleResize);
    return () => {
      desktop.removeEventListener('change', handleResize);
      dialog.close();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Navigation menu"
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-white p-0 shadow-2xl backdrop:bg-slate-900/40"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="relative h-full">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
        <Sidebar onNavigate={onClose} />
      </div>
    </dialog>
  );
}
