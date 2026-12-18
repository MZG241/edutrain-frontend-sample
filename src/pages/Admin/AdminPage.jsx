import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ban, BookOpen, Check, Clock3, GraduationCap, LoaderCircle, RefreshCw, Users, X } from "lucide-react";
import { toast } from "sonner";
import AdminSidebar from "../../components/layout/AdminSidebar";
import { clearApiCache } from "../../services/api";
import { adminApi, getCourses, getDashboard, getStudents, updateEnrollmentStatus } from "../../services/adminService";
import { formatCourseDuration, formatFcfa } from "../../utils/courseDisplay";

const educationLabels = {
  bepc: "BEPC",
  baccalaureate: "Baccalauréat",
  bachelor: "Licence",
  master: "Master",
  phd: "Doctorat / PhD",
  other: "Autre",
};

function getMonthlyEnrollmentData(monthlyCounts) {
  return monthlyCounts.map((month) => {
    const [year, monthNumber] = month.key.split("-").map(Number);
    return {
      ...month,
      label: new Date(year, monthNumber - 1, 1).toLocaleDateString("fr-FR", { month: "short" }),
    };
  });
}

function EnrollmentActivityChart({ monthlyCounts }) {
  const months = getMonthlyEnrollmentData(monthlyCounts);
  const maxCount = Math.max(...months.map((month) => month.count), 1);
  const chartHeight = 180;

  return (
    <div className="activity-chart" role="img" aria-label="Nombre de demandes d’inscription sur les six derniers mois">
      <div className="activity-chart__bars">
        {months.map((month) => (
          <div className="activity-chart__column" key={month.key}>
            <div className="activity-chart__value">{month.count}</div>
            <div className="activity-chart__track">
              <div
                className="activity-chart__bar"
                style={{ height: `${Math.max((month.count / maxCount) * chartHeight, month.count ? 8 : 3)}px` }}
                title={`${month.count} demande${month.count === 1 ? "" : "s"} en ${month.label}`}
              />
            </div>
            <span>{month.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminPage({ user, onLogout }) {
  const [data, setData] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [dashboard, courses, students, trainers, certificates] = await Promise.all([
        getDashboard(),
        getCourses(),
        getStudents(1, 5),
        adminApi.trainersPage(1, 5),
        adminApi.certificatesPage(1, 5),
      ]);
      setData({
        dashboard,
        courses: courses.slice(0, 5),
        enrollments: dashboard.recent_enrollments.slice(0, 5),
        students: students.items || [],
        trainers: trainers.items || [],
        certificates: certificates.items || [],
      });
      setError("");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) onLogout();
      setError(err.response?.data?.detail || "Les données du centre ne sont pas disponibles.");
    }
  }, [onLogout]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const refresh = () => { clearApiCache(); setError(""); load(); };

  async function decide(id, status) {
    setBusyId(id);
    try {
      await updateEnrollmentStatus(id, status);
      const messages = {
        approved: "Demande acceptée.",
        rejected: "Demande refusée.",
        cancelled: "Demande annulée.",
      };
      toast.success(messages[status] || "Demande mise à jour.");
      await load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "La décision n’a pas pu être enregistrée.");
    } finally {
      setBusyId(null);
    }
  }

  const stats = data?.dashboard.stats;
  const enrollmentStatuses = data?.dashboard.charts.enrollments_by_status || {};
  const statusCounts = data ? [
    { key: "pending", label: "En attente", count: enrollmentStatuses.pending || 0, color: "#d7a84b" },
    { key: "approved", label: "Acceptées", count: enrollmentStatuses.approved || 0, color: "#2f7652" },
    { key: "rejected", label: "Refusées", count: enrollmentStatuses.rejected || 0, color: "#b6533a" },
    { key: "cancelled", label: "Annulées", count: enrollmentStatuses.cancelled || 0, color: "#818c83" },
  ] : [];
  const totalStatusCount = statusCounts.reduce((total, status) => total + status.count, 0);
  let gradientPosition = 0;
  const statusGradient = statusCounts.map((status) => {
    const start = gradientPosition;
    const size = totalStatusCount ? (status.count / totalStatusCount) * 360 : 0;
    gradientPosition += size;
    return `${status.color} ${start}deg ${gradientPosition}deg`;
  }).join(", ");

  return <div className="admin-shell"><AdminSidebar user={user} onLogout={onLogout} /><main className="admin-main"><div className="admin-page"><div className="admin-heading"><div><span className="section-kicker">Espace du centre</span><h1>Bonjour, {user.full_name}</h1><p>Suivez l’activité et traitez les demandes de formation.</p></div><div className="admin-actions"><button className="button button--cream" onClick={refresh}><RefreshCw size={16} /> Actualiser</button></div></div>
    {error && <div className="catalog-state catalog-state--error"><h3>Chargement interrompu</h3><p>{error}</p><button className="button button--dark" onClick={load}>Réessayer</button></div>}
    {!data && !error && <div className="admin-loading"><LoaderCircle className="spin" /> Chargement de votre espace…</div>}
    {data && <><section className="admin-stats" aria-label="Indicateurs du centre"><article><span><Users size={18} /></span><small>Apprenants actifs</small><strong>{stats.students}</strong></article><article><span><BookOpen size={18} /></span><small>Formations actives</small><strong>{stats.courses}</strong></article><article><span><Clock3 size={18} /></span><small>Demandes en attente</small><strong>{stats.pending_enrollments}</strong></article><article><span><GraduationCap size={18} /></span><small>Certificats valides</small><strong>{stats.valid_certificates}</strong></article></section>
      <section className="admin-charts" aria-label="Graphiques du centre">
        <article className="admin-chart-card">
          <div className="admin-section-heading"><div><span className="section-kicker">Activité</span><h2>Demandes par mois</h2></div></div>
          <EnrollmentActivityChart monthlyCounts={data.dashboard.charts.enrollments_by_month} />
        </article>
        <article className="admin-chart-card admin-chart-card--status">
          <div className="admin-section-heading"><div><span className="section-kicker">Répartition</span><h2>État des demandes</h2></div></div>
          <div className="status-chart">
            <div
              className="status-chart__donut"
              style={{ background: totalStatusCount ? `conic-gradient(${statusGradient})` : "#ecece4" }}
              role="img"
              aria-label={`${totalStatusCount} demandes au total`}
            >
              <span><strong>{totalStatusCount}</strong><small>Total</small></span>
            </div>
            <div className="status-chart__legend">
              {statusCounts.map((status) => (
                <div key={status.key}>
                  <span className="status-chart__dot" style={{ background: status.color }} />
                  <span>{status.label}</span>
                  <strong>{status.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">À traiter</span><h2>Demandes d’inscription</h2></div><Link className="text-action" to="/admin/manage/enrollments">Voir toutes les demandes</Link></div>{data.enrollments.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>N° demande</th><th>Candidat</th><th>Niveau d’études</th><th>Formation</th><th>Reçue le</th><th>État</th><th>Décision</th></tr></thead><tbody>{data.enrollments.map((item) => <tr key={item.id}><td><Link to={`/admin/manage/enrollments/${item.id}`}><strong>{item.request_number}</strong></Link></td><td><Link to={`/admin/manage/students/${item.student_id}`}><strong>{item.student_name}</strong></Link><small>{item.student_email || "Adresse non renseignée"}</small></td><td>{educationLabels[item.education_level] || "—"}</td><td>{item.course_title}</td><td>{new Date(item.created_at).toLocaleDateString("fr-FR")}</td><td><span className={`status-pill status-pill--${item.status}`}>{({ pending: "En attente", approved: "Acceptée", rejected: "Refusée", cancelled: "Annulée" })[item.status] || item.status}</span></td><td>{item.status === "pending" ? <div className="decision-actions"><button aria-label="Accepter la demande" title="Accepter" disabled={busyId === item.id} onClick={() => decide(item.id, "approved")}><Check size={16} /></button><button aria-label="Refuser la demande" title="Refuser" disabled={busyId === item.id} onClick={() => decide(item.id, "rejected")}><X size={16} /></button><button aria-label="Annuler la demande" title="Annuler la demande" disabled={busyId === item.id} onClick={() => decide(item.id, "cancelled")}><Ban size={16} /></button></div> : <span className="admin-muted">Traitée</span>}</td></tr>)}</tbody></table></div> : <div className="admin-empty"><p>Aucune demande pour le moment.</p><Link to="/courses" className="text-action">Voir le catalogue <BookOpen size={15} /></Link></div>}</section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">Catalogue</span><h2>Formations gérées par le centre</h2></div><Link className="text-action" to="/admin/manage/courses">Voir toutes les formations</Link></div>{data.courses.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Formation</th><th>Code</th><th>Durée</th><th>Prix</th><th>État</th><th></th></tr></thead><tbody>{data.courses.map((course) => <tr key={course.id}><td><Link to={`/admin/manage/courses/${course.id}`}>{course.title}</Link></td><td>{course.code}</td><td>{formatCourseDuration(course)}</td><td>{formatFcfa(course.price)}</td><td><span className={`status-pill ${course.is_active ? "status-pill--approved" : "status-pill--cancelled"}`}>{course.is_active ? "Active" : "Désactivée"}</span></td><td><Link to={`/admin/manage/courses/${course.id}`}>Détails</Link></td></tr>)}</tbody></table></div> : <div className="admin-empty"><p>Aucune formation enregistrée.</p></div>}</section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">Dossiers</span><h2>Apprenants</h2></div><Link className="text-action" to="/admin/manage/students">Voir tous les apprenants</Link></div>{data.students.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Apprenant</th><th>Numéro</th><th>E-mail</th><th>Contact</th><th>État</th><th></th></tr></thead><tbody>{data.students.map((student) => <tr key={student.id}><td><Link to={`/admin/manage/students/${student.id}`}><strong>{student.first_name} {student.last_name}</strong></Link></td><td>{student.student_number}</td><td>{student.email || "—"}</td><td>{student.phone || "—"}</td><td><span className={`status-pill ${student.is_active ? "status-pill--approved" : "status-pill--cancelled"}`}>{student.is_active ? "Actif" : "Inactif"}</span></td><td><Link to={`/admin/manage/students/${student.id}`}>Détails</Link></td></tr>)}</tbody></table></div> : <div className="admin-empty"><p>Aucun apprenant enregistré.</p></div>}</section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">Équipe</span><h2>Formateurs</h2></div><Link className="text-action" to="/admin/manage/trainers">Voir tous les formateurs</Link></div>{data.trainers.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Formateur</th><th>Spécialité</th><th>E-mail</th><th>État</th><th></th></tr></thead><tbody>{data.trainers.map((trainer) => <tr key={trainer.id}><td><Link to={`/admin/manage/trainers/${trainer.id}`}>{trainer.first_name} {trainer.last_name}</Link></td><td>{trainer.specialization || "—"}</td><td>{trainer.email || "—"}</td><td>{trainer.is_active ? "Actif" : "Inactif"}</td><td><Link to={`/admin/manage/trainers/${trainer.id}`}>Détails</Link></td></tr>)}</tbody></table></div> : <div className="admin-empty"><p>Aucun formateur enregistré.</p></div>}</section>
      <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">Réussites</span><h2>Certificats récents</h2></div><Link className="text-action" to="/admin/manage/certificates">Voir tous les certificats</Link></div>{data.certificates.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Certificat</th><th>Date d’émission</th><th>État</th><th></th></tr></thead><tbody>{data.certificates.map((certificate) => <tr key={certificate.id}><td>{certificate.certificate_number}</td><td>{new Date(certificate.issue_date).toLocaleDateString("fr-FR")}</td><td>{certificate.is_valid ? "Valide" : "Révoqué"}</td><td><Link to={`/admin/manage/certificates/${certificate.id}`}>Détails</Link></td></tr>)}</tbody></table></div> : <div className="admin-empty"><p>Aucun certificat enregistré.</p></div>}</section></>}
  </div></main></div>;
}

export default AdminPage;
