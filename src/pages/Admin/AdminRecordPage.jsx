import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import AdminSidebar from "../../components/layout/AdminSidebar";
import api from "../../services/api";

const resourceTitles = {
  courses: "Formation",
  trainers: "Formateur",
  students: "Apprenant",
  certificates: "Certificat",
  enrollments: "Demande d’inscription",
  users: "Compte équipe",
};

const fieldLabels = {
  request_number: "Numéro de demande",
  certificate_number: "Numéro de certificat",
  verification_code: "Code de vérification",
  first_name: "Prénom",
  last_name: "Nom",
  full_name: "Nom complet",
  student_name: "Apprenant",
  student_email: "E-mail de l’apprenant",
  title: "Titre",
  course_title: "Formation",
  code: "Code",
  slug: "Adresse de la formation",
  email: "E-mail",
  phone: "Téléphone",
  address: "Adresse",
  specialization: "Spécialité",
  bio: "Biographie",
  education_level: "Niveau d’études",
  identity_document_type: "Type de pièce",
  identity_document_number: "Numéro de pièce",
  duration_hours: "Durée en heures",
  duration_months: "Durée en mois",
  price: "Prix",
  description: "Description",
  status: "État",
  is_active: "Actif",
  is_valid: "Valide",
  created_at: "Créé le",
  updated_at: "Mis à jour le",
  issue_date: "Date d’émission",
  enrollment_date: "Date d’inscription",
};

const statusLabels = {
  pending: "En attente",
  approved: "Acceptée",
  rejected: "Refusée",
  cancelled: "Annulée",
};

const educationLabels = {
  bepc: "BEPC",
  baccalaureate: "Baccalauréat",
  bachelor: "Licence",
  master: "Master",
  phd: "Doctorat / PhD",
  other: "Autre",
};

function displayValue(value, key) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  if (key === "status") return statusLabels[value] || value;
  if (key === "education_level") return educationLabels[value] || value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value).toLocaleString("fr-FR");
  }
  return String(value);
}

function AdminRecordPage({ user, onLogout, resourceName, recordId }) {
  const resource = resourceName;
  const id = recordId;
  const [record, setRecord] = useState(null);
  const [studentEnrollments, setStudentEnrollments] = useState([]);
  const [courseStats, setCourseStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let active = true;
    const path = resource === "enrollments"
      ? `/enrollments/manage/${id}`
      : `/${resource}/${id}`;
    const recordRequest = api.get(path);
    const relatedRequest = resource === "students"
      ? api.get(`/students/${id}/enrollments`)
      : Promise.resolve(null);
    Promise.all([recordRequest, relatedRequest])
      .then(([{ data }, enrollmentsResponse]) => {
        if (active) {
          setRecord(data);
          if (enrollmentsResponse) setStudentEnrollments(enrollmentsResponse.data);
        }
      })
      .catch((requestError) => {
        if (requestError.response?.status === 401 || requestError.response?.status === 403) onLogout();
        if (active) setError(requestError.response?.data?.detail || "Impossible de charger ce détail.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [resource, id, onLogout]);

  useEffect(() => {
    if (resource !== "courses") return undefined;
    let active = true;
    api.get(`/courses/${id}/stats`)
      .then(({ data }) => {
        if (active) setCourseStats(data);
      })
      .catch((requestError) => {
        if (active) setStatsError(requestError.response?.data?.detail || "Impossible de charger les statistiques de cette formation.");
      });
    return () => { active = false; };
  }, [resource, id]);

  const title = resourceTitles[resource] || "Détail";
  return (
    <div className="admin-shell">
      <AdminSidebar user={user} onLogout={onLogout} />
      <main className="admin-main">
        <div className="admin-page">
          <div className="admin-heading">
            <div>
              <Link className="back-link" to={`/admin/manage/${resource}`}><ArrowLeft size={15} /> Retour à {resourceTitles[resource]?.toLowerCase() || "la liste"}</Link>
              <h1>{title}</h1>
              <p>Consultez les informations complètes de cet enregistrement.</p>
            </div>
            {["courses", "trainers", "students"].includes(resource) && (
              <Link className="button button--dark" to={`/admin/manage/${resource}?edit=${id}`}>Modifier</Link>
            )}
          </div>
          {loading && <div className="admin-loading"><LoaderCircle className="spin" /> Chargement…</div>}
          {error && <div className="catalog-state catalog-state--error"><h3>Détail indisponible</h3><p>{error}</p></div>}
          {resource === "courses" && courseStats && <section className="admin-course-metrics" aria-label="Statistiques des inscriptions">
            {[
              ["Inscriptions au total", courseStats.total_enrollments],
              ["En attente", courseStats.pending_enrollments],
              ["Acceptées", courseStats.approved_enrollments],
              ["Refusées / annulées", courseStats.rejected_enrollments + courseStats.cancelled_enrollments],
            ].map(([label, count]) => <article key={label}><span>{label}</span><strong>{count}</strong></article>)}
            <Link className="button button--cream" to={`/admin/manage/enrollments?course_id=${id}`}>Voir les inscriptions</Link>
          </section>}
          {statsError && <p className="form-notice">{statsError}</p>}
          {resource === "students" && record && <section className="admin-section">
            <div className="admin-section-heading">
              <div><span className="section-kicker">Parcours</span><h2>Formations de l’apprenant</h2></div>
            </div>
            {studentEnrollments.length > 0
              ? <div className="admin-course-list">{studentEnrollments.map((enrollment) => (
                <article key={`${enrollment.course_code}-${enrollment.enrollment_date}`}>
                  <div><strong>{enrollment.course_title}</strong><small>{enrollment.course_code} · Inscription du {new Date(enrollment.enrollment_date).toLocaleDateString("fr-FR")}</small></div>
                  <span className={`status-pill status-pill--${enrollment.status}`}>{statusLabels[enrollment.status] || enrollment.status}</span>
                </article>
              ))}</div>
              : <div className="admin-empty">Aucune formation associée à cet apprenant.</div>}
          </section>}
          {record && <section className="admin-section resource-form-section">
            <dl className="admin-record-details">
              {Object.entries(record)
                .filter(([key]) => !["id", "student_id", "course_id"].includes(key))
                .map(([key, value]) => (
                <div key={key}>
                  <dt>{fieldLabels[key] || key.replaceAll("_", " ")}</dt>
                  <dd>{displayValue(value, key)}</dd>
                </div>
                ))}
            </dl>
          </section>}
        </div>
      </main>
    </div>
  );
}

export default AdminRecordPage;
