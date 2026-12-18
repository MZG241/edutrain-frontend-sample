import { Link } from "react-router-dom";
import { Ban, Check, Download, ShieldOff, Trash2, X } from "lucide-react";
import { formatCourseDuration, formatFcfa } from "../../utils/courseDisplay";

const educationLabels = {
  bepc: "BEPC",
  baccalaureate: "Baccalauréat",
  bachelor: "Licence",
  master: "Master",
  phd: "Doctorat / PhD",
  other: "Autre",
};

const statusLabels = {
  pending: "En attente",
  approved: "Acceptée",
  rejected: "Refusée",
  cancelled: "Annulée",
  valid: "Valide",
  revoked: "Révoqué",
};

const statusStyles = {
  valid: "approved",
  revoked: "cancelled",
};

const headers = {
  courses: ["Formation", "Code", "Durée", "Prix", "Inscrits", "Statut", "Actions"],
  trainers: ["Formateur", "Spécialité", "E-mail", "Téléphone", "Statut", "Actions"],
  students: ["Apprenant", "Numéro", "E-mail", "Téléphone", "Niveau d’études", "Statut", "Actions"],
  enrollments: ["N° demande", "Apprenant", "Formation", "E-mail", "Reçue le", "Statut", "Actions"],
  certificates: ["Certificat", "Apprenant · formation", "Émis le", "Statut", "Actions"],
  users: ["Nom complet", "E-mail", "Rôle", "Créé le", "Statut", "Actions"],
};

function Status({ active, value }) {
  const label = value ? statusLabels[value] || value : active ? "Actif" : "Inactif";
  const style = value ? statusStyles[value] || value : active ? "approved" : "cancelled";
  return <span className={`status-pill status-pill--${style}`}>{label}</span>;
}

function AdminResourceTable({ resource, rows, onEdit, onRemove, onDownload, onRevoke, onDecide, currentUserId, canDeleteUsers }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table admin-resource-table">
        <thead><tr>{headers[resource].map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {resource === "courses" && <>
                <td>{row.title}</td><td>{row.code}</td><td>{formatCourseDuration(row)}</td><td>{formatFcfa(row.price)}</td><td>{row.enrollment_count ?? 0}</td><td><Status active={row.is_active} /></td>
              </>}
              {resource === "trainers" && <>
                <td>{row.first_name} {row.last_name}</td><td>{row.specialization || "—"}</td><td>{row.email || "—"}</td><td>{row.phone || "—"}</td><td><Status active={row.is_active} /></td>
              </>}
              {resource === "students" && <>
                <td>{row.first_name} {row.last_name}</td><td>{row.student_number}</td><td>{row.email || "—"}</td><td>{row.phone || "—"}</td><td>{educationLabels[row.education_level] || "—"}</td><td><Status active={row.is_active} /></td>
              </>}
              {resource === "enrollments" && <>
                <td>{row.request_number}</td><td>{row.student_name}</td><td>{row.course_title}</td><td>{row.student_email || "—"}</td><td>{new Date(row.created_at).toLocaleDateString("fr-FR")}</td><td><Status value={row.status} /></td>
              </>}
              {resource === "certificates" && <>
                <td>{row.certificate_number}</td><td><strong>{row.student_name || "—"}</strong><small>{row.course_title || "—"}</small></td><td>{new Date(row.issue_date).toLocaleDateString("fr-FR")}</td><td><Status value={row.is_valid ? "valid" : "revoked"} /></td>
              </>}
              {resource === "users" && <>
                <td>{row.full_name}{row.id === currentUserId ? " (vous)" : ""}</td><td>{row.email}</td><td>{row.role === "staff" ? "Équipe" : row.role}</td><td>{new Date(row.created_at).toLocaleDateString("fr-FR")}</td><td><Status active={row.is_active} /></td>
              </>}
              <td>
                <div className="admin-table-actions">
                  {["courses", "trainers", "students"].includes(resource) && <>
                    <button className="button button--cream button--small" onClick={() => onEdit(row)}>Modifier</button>
                    <button className="decision-actions" aria-label="Supprimer" onClick={() => onRemove(row)}><Trash2 size={15} /></button>
                  </>}
                  {resource === "enrollments" && row.status === "pending" && <>
                    <button className="decision-actions" aria-label="Accepter la demande" onClick={() => onDecide(row.id, "approved")}><Check size={15} /></button>
                    <button className="decision-actions" aria-label="Refuser la demande" onClick={() => onDecide(row.id, "rejected")}><X size={15} /></button>
                    <button className="button button--cream button--small" aria-label="Annuler la demande" onClick={() => onDecide(row.id, "cancelled")}><Ban size={15} /> Annuler</button>
                  </>}
                  {resource === "certificates" && <>
                    <button className="button button--cream button--small" onClick={() => onDownload(row.id)}><Download size={15} /> PDF</button>
                    {row.is_valid && <button className="button button--orange button--small" onClick={() => onRevoke(row.id)}><ShieldOff size={15} /> Révoquer</button>}
                  </>}
                  {resource === "users" && canDeleteUsers && row.id !== currentUserId && (
                    <button className="decision-actions" aria-label={`Supprimer le compte de ${row.full_name}`} onClick={() => onRemove(row)}><Trash2 size={15} /></button>
                  )}
                  <Link className="button button--cream button--small" to={`/admin/manage/${resource}/${row.id}`}>Détails</Link>
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="admin-table-empty" colSpan={headers[resource].length}>Aucun résultat pour ces critères.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default AdminResourceTable;
