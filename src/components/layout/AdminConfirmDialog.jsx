import { useEffect, useRef } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";

const resourceNames = {
  courses: "cette formation",
  trainers: "ce formateur",
  students: "cet apprenant",
  users: "ce compte utilisateur",
};

function AdminConfirmDialog({ resource, recordName, busy, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onCancel();
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll("button:not(:disabled)");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="admin-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        className="admin-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-delete-title"
        aria-describedby="admin-delete-description"
      >
        <span className="admin-confirm-dialog__icon"><AlertTriangle size={21} /></span>
        <h2 id="admin-delete-title">Confirmer la suppression</h2>
        <p id="admin-delete-description">
          Voulez-vous vraiment supprimer {resourceNames[resource] || "cet élément"}
          {recordName ? <> « <strong>{recordName}</strong> »</> : ""} ? Cette action est définitive.
        </p>
        <div className="admin-confirm-dialog__actions">
          <button ref={cancelRef} className="button button--cream" onClick={onCancel} disabled={busy}>Annuler</button>
          <button className="button button--orange" onClick={onConfirm} disabled={busy}>
            {busy && <LoaderCircle className="spin" size={16} />}
            {busy ? "Suppression…" : "Supprimer"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default AdminConfirmDialog;
