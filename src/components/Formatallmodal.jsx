import { Modal, Btn } from "./ui";

// ============================================================
// FORMAT ALL MODAL
// Reusable confirmation dialog for clearing all routines.
// ============================================================
export function FormatAllModal({ open, onClose, onConfirm, count = 0 }) {
  return (
    <Modal open={open} onClose={onClose} title="Format All Timetable">
      <div className="flex flex-col gap-5">
        <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl text-sm text-rose-700 dark:text-rose-300">
          This will <strong>permanently delete all {count} timetable entries</strong> across every class and section. Cannot be undone.
        </div>
        <div className="flex justify-end gap-3">
          <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
          <button
            onClick={onConfirm}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white transition-colors"
          >
            Yes, Clear Everything
          </button>
        </div>
      </div>
    </Modal>
  );
}