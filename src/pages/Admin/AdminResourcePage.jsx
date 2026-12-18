import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, LoaderCircle, Plus, RefreshCw, Save } from "lucide-react";
import { toast } from "sonner";
import AdminSidebar from "../../components/layout/AdminSidebar";
import AdminPagination from "../../components/layout/AdminPagination";
import AdminTableFilters from "../../components/layout/AdminTableFilters";
import AdminResourceTable from "../../components/layout/AdminResourceTable";
import AdminConfirmDialog from "../../components/layout/AdminConfirmDialog";
import api, { clearApiCache } from "../../services/api";
import { adminApi, getEnrollments, getStudents, updateEnrollmentStatus } from "../../services/adminService";

const labels = { courses: "Formations", trainers: "Formateurs", students: "Apprenants", certificates: "Certificats", users: "Comptes équipe", enrollments: "Demandes d’inscription" };
const blankCourse = { title: "", code: "", description: "", duration_hours: "0", duration_months: "1", price: "0", thumbnail_url: null, image_file: null, is_active: true };
const blankTrainer = { first_name: "", last_name: "", email: "", phone: "", specialization: "", bio: "", is_active: true };
const blankStudent = { first_name: "", last_name: "", email: "", phone: "", address: "", education_level: "", identity_document_type: "national_id", identity_document_number: "", course_id: "", is_active: true };
const blankUser = { full_name: "", email: "", password: "" };
const emptyFilters = { search: "", status: "", education_level: "", course_id: "", role: "" };

function getApiFilters(resource, filters) {
  const params = {};
  if (filters.search.trim()) params.search = filters.search.trim();
  if (filters.status !== "") {
    if (resource === "certificates") params.is_valid = filters.status === "true";
    else if (resource === "enrollments") params.status = filters.status;
    else params.is_active = filters.status === "true";
  }
  if (resource === "students" && filters.education_level) params.education_level = filters.education_level;
  if (["students", "enrollments"].includes(resource) && filters.course_id) params.course_id = filters.course_id;
  if (resource === "users" && filters.role) params.role = filters.role;
  return params;
}

function AdminResourcePage({ user, onLogout }) {
  const { resource } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [filterInputs, setFilterInputs] = useState(() => ({
    ...emptyFilters,
    course_id: searchParams.get("course_id") || "",
  }));
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters,
    course_id: searchParams.get("course_id") || "",
  }));
  const [form, setForm] = useState(() => resource === "trainers" ? blankTrainer : resource === "students" ? blankStudent : resource === "users" ? blankUser : blankCourse);

  const load = useCallback(async () => {
    try {
      let result;
      const apiFilters = getApiFilters(resource, filters);
      if (resource === "courses") result = await adminApi.coursesPage(page, 5, apiFilters);
      else if (resource === "trainers") result = await adminApi.trainersPage(page, 5, apiFilters);
      else if (resource === "students") {
        const [students, availableCourses] = await Promise.all([getStudents(page, 5, apiFilters), adminApi.courses()]);
        result = students;
        setCourses(availableCourses);
      } else if (resource === "certificates") {
        const [certificates, requests] = await Promise.all([adminApi.certificatesPage(page, 5, apiFilters), getEnrollments()]);
        result = certificates;
        setEnrollments(requests);
      } else if (resource === "enrollments") {
        const [requests, availableCourses] = await Promise.all([
          adminApi.enrollmentsPage(page, 5, apiFilters),
          adminApi.courses(),
        ]);
        result = requests;
        setCourses(availableCourses);
      } else if (resource === "users") result = await adminApi.usersPage(page, 5, apiFilters);
      else await Promise.reject(new Error("Page de gestion inconnue."));
      setRows(result.items || []);
      setTotal(result.total || 0);
      setTotalPages(result.total_pages || 0);
      setError("");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) onLogout();
      setError(err.response?.data?.detail || err.message || "Impossible de charger ces données.");
    } finally { setLoading(false); }
  }, [resource, onLogout, page, filters]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);
  const refresh = () => { clearApiCache(); setLoading(true); setError(""); load(); };
  const changePage = (nextPage) => {
    setPage(nextPage);
    setLoading(true);
    setError("");
  };
  const changeFilterInput = (name, value) => {
    setFilterInputs((current) => ({ ...current, [name]: value }));
  };
  const applyFilters = (event) => {
    event.preventDefault();
    setFilters({ ...filterInputs });
    setPage(1);
    setLoading(true);
    setError("");
  };
  const clearFilters = () => {
    setFilterInputs({ ...emptyFilters });
    setFilters({ ...emptyFilters });
    setPage(1);
    setLoading(true);
    setError("");
  };

  const startEdit = useCallback((row) => {
    setEditing(row.id);
    setImagePreview("");
    setForm(resource === "courses" ? { ...row, duration_hours: String(row.duration_hours || 0), duration_months: row.duration_months ? String(row.duration_months) : "", price: String(row.price), image_file: null } : { ...row, email: row.email || "", phone: row.phone || "", address: row.address || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [resource]);

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (!editId || !["courses", "trainers", "students"].includes(resource)) return undefined;
    let active = true;
    api.get(`/${resource}/${editId}`)
      .then(({ data }) => {
        if (active) startEdit(data);
      })
      .catch((requestError) => {
        if (active) toast.error(requestError.response?.data?.detail || "Impossible de charger cet élément à modifier.");
      })
      .finally(() => {
        if (active) setSearchParams({}, { replace: true });
      });
    return () => { active = false; };
  }, [resource, searchParams, setSearchParams, startEdit]);

  function change(event) {
    const { name, value, type, checked, files } = event.target;
    if (type === "file") {
      const file = files?.[0] || null;
      setForm((current) => ({ ...current, [name]: file }));
      setImagePreview(file ? URL.createObjectURL(file) : "");
      return;
    }
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function submit(event) {
    event.preventDefault(); setSaving(true);
    try {
      let successMessage;
      if (resource === "courses") {
        const payload = {
          title: form.title,
          description: form.description || null,
          duration_hours: Number(form.duration_hours || 0),
          duration_months: Number(form.duration_months),
          price: Number(form.price),
          is_active: form.is_active,
        };
        const savedCourse = editing
          ? await adminApi.updateCourse(editing, payload)
          : await adminApi.createCourse(payload);
        successMessage = editing
          ? "Modifications enregistrées."
          : `Formation créée. Code attribué : ${savedCourse.code}.`;
        if (form.image_file) {
          try {
            await adminApi.uploadCourseThumbnail(savedCourse.id, form.image_file);
          } catch (imageError) {
            setEditing(savedCourse.id);
            setForm({ ...savedCourse, duration_hours: String(savedCourse.duration_hours), duration_months: String(savedCourse.duration_months || ""), price: String(savedCourse.price), image_file: form.image_file });
            await load();
            toast.error(imageError.response?.data?.detail || "La formation est enregistrée, mais l’image n’a pas été téléversée. Réessayez.");
            return;
          }
        }
      } else if (resource === "trainers") {
        const payload = { ...form, email: form.email || null, phone: form.phone || null };
        if (editing) await adminApi.updateTrainer(editing, payload); else await adminApi.createTrainer(payload);
      } else if (resource === "students") {
        const payload = { first_name: form.first_name, last_name: form.last_name, email: form.email || null, phone: form.phone || null, address: form.address || null, education_level: form.education_level || null, identity_document_type: form.identity_document_type, identity_document_number: form.identity_document_number, is_active: form.is_active };
        if (editing) await adminApi.updateStudent(editing, payload);
        else await adminApi.registerStudent({ ...payload, course_id: form.course_id, student_number: `ET-${Date.now().toString(36).toUpperCase()}` });
      } else if (resource === "users") {
        await adminApi.createUser({ full_name: form.full_name, email: form.email, password: form.password });
      }
      toast.success(successMessage || (editing ? "Modifications enregistrées." : "Enregistrement créé."));
      setEditing(null); setForm(resource === "trainers" ? blankTrainer : resource === "students" ? blankStudent : resource === "users" ? blankUser : blankCourse);
      if (page !== 1) setPage(1); else await load();
    } catch (err) { toast.error(err.response?.data?.detail || err.message || "Enregistrement impossible."); }
    finally { setSaving(false); }
  }

  async function remove(row) {
    setDeleting(true);
    try {
      if (resource === "courses") await adminApi.deleteCourse(row.id);
      else if (resource === "trainers") await adminApi.deleteTrainer(row.id);
      else if (resource === "students") await adminApi.deleteStudent(row.id);
      else if (resource === "users") await adminApi.deleteUser(row.id);
      await load();
      setDeleteTarget(null);
      toast.success("Élément supprimé.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Suppression impossible.");
    } finally {
      setDeleting(false);
    }
  }

  async function generate(enrollmentId) {
    try { await adminApi.generateCertificate(enrollmentId); toast.success("Certificat généré."); await load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Génération impossible."); }
  }

  async function revoke(id) {
    try { await adminApi.revokeCertificate(id); toast.success("Certificat révoqué."); await load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Révocation impossible."); }
  }

  async function decideEnrollment(id, status) {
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
    }
  }

  async function download(id) {
    try {
      const blob = await adminApi.downloadCertificate(id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `EduTrain-${id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      let message = err.response?.data?.detail;
      if (err.response?.data instanceof Blob) {
        try {
          const responseText = await err.response.data.text();
          message = JSON.parse(responseText).detail || message;
        } catch {
          message = undefined;
        }
      }
      toast.error(message || "Téléchargement impossible.");
    }
  }

  const title = labels[resource] || "Gestion";
  const editable = ["courses", "trainers", "students", "users"].includes(resource);
  return <div className="admin-shell"><AdminSidebar user={user} onLogout={onLogout} /><main className="admin-main"><div className="admin-page"><div className="admin-heading"><div><Link className="back-link" to="/admin"><ArrowLeft size={15} /> Tableau de bord</Link><h1>{title}</h1><p>Gestion connectée aux services du centre.</p></div><button className="button button--cream" onClick={refresh}><RefreshCw size={16} /> Actualiser</button></div>
    {(editable || resource === "users") && <section className="admin-section resource-form-section"><div className="admin-section-heading"><div><span className="section-kicker">{editing ? "Modifier" : "Ajouter"}</span><h2>{editing ? "Modifier l’enregistrement" : `Créer ${resource === "courses" ? "une formation" : resource === "trainers" ? "un formateur" : resource === "students" ? "un apprenant" : "un compte équipe"}`}</h2></div>{editing && <button className="text-action" onClick={() => { setEditing(null); setForm(resource === "trainers" ? blankTrainer : resource === "students" ? blankStudent : resource === "users" ? blankUser : blankCourse); }}>Annuler</button>}</div>
      <form className="resource-form" onSubmit={submit}>
        {resource === "courses" && <>
          <label>Titre<input name="title" value={form.title || ""} onChange={change} required maxLength={150} /></label>
          {editing && <label>Code attribué<input value={form.code || ""} readOnly /></label>}
          <label>Durée du programme<select name="duration_months" value={form.duration_months || ""} onChange={change} required><option value="">Choisir la durée</option><option value="1">1 mois</option><option value="2">2 mois</option><option value="3">3 mois</option><option value="4">4 mois</option><option value="6">6 mois</option><option value="9">9 mois</option><option value="12">1 an</option><option value="18">18 mois</option><option value="24">2 ans</option><option value="36">3 ans</option></select></label>
          <label>Prix (FCFA)<input type="number" step="1" min="0" name="price" value={form.price ?? "0"} onChange={change} required /></label>
          <div className="resource-form-wide course-image-control">
            <label htmlFor="course-image-upload">Image de la formation <small>(facultative, illustration par défaut si vide)</small></label>
            <img src={imagePreview || form.thumbnail_url || "/course-placeholder.svg"} alt="Aperçu de la formation" />
            <label className="button button--cream" htmlFor="course-image-upload"><ImagePlus size={16} /> Choisir une image</label>
            <input id="course-image-upload" type="file" name="image_file" accept="image/png,image/jpeg,image/webp" onChange={change} />
            <small>PNG, JPEG ou WebP — 4 Mo maximum.</small>
          </div>
          <label className="resource-form-wide">Description<textarea name="description" value={form.description || ""} onChange={change} rows="3" /></label>
          <label className="resource-checkbox"><input type="checkbox" name="is_active" checked={Boolean(form.is_active)} onChange={change} /> Visible dans le catalogue</label>
        </>}
        {resource === "trainers" && <><label>Prénom<input name="first_name" value={form.first_name || ""} onChange={change} required maxLength={100} /></label><label>Nom<input name="last_name" value={form.last_name || ""} onChange={change} required maxLength={100} /></label><label>E-mail<input type="email" name="email" value={form.email || ""} onChange={change} /></label><label>Téléphone<input name="phone" value={form.phone || ""} onChange={change} /></label><label>Spécialité<input name="specialization" value={form.specialization || ""} onChange={change} /></label><label className="resource-form-wide">Biographie<textarea name="bio" value={form.bio || ""} onChange={change} rows="3" /></label><label className="resource-checkbox"><input type="checkbox" name="is_active" checked={Boolean(form.is_active)} onChange={change} /> Actif</label></>}
        {resource === "students" && <><label>Prénom<input name="first_name" value={form.first_name || ""} onChange={change} required /></label><label>Nom<input name="last_name" value={form.last_name || ""} onChange={change} required /></label><label>E-mail<input type="email" name="email" value={form.email || ""} onChange={change} /></label><label>Téléphone<input name="phone" value={form.phone || ""} onChange={change} /></label>{!editing && <label>Formation<select name="course_id" value={form.course_id || ""} onChange={change} required><option value="">Choisir une formation</option>{courses.filter((course) => course.is_active).map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>}<label>Niveau d’études<select name="education_level" value={form.education_level || ""} onChange={change}><option value="">Non renseigné</option><option value="bepc">BEPC</option><option value="baccalaureate">Baccalauréat</option><option value="bachelor">Licence</option><option value="master">Master</option><option value="phd">Doctorat / PhD</option><option value="other">Autre</option></select></label><label>Type de pièce<select name="identity_document_type" value={form.identity_document_type || ""} onChange={change} required><option value="national_id">Carte nationale d’identité</option><option value="passport">Passeport</option><option value="driver_license">Permis de conduire</option><option value="other">Autre</option></select></label><label>Numéro de pièce<input name="identity_document_number" value={form.identity_document_number || ""} onChange={change} required minLength={2} maxLength={100} autoComplete="off" /></label><label className="resource-form-wide">Adresse<input name="address" value={form.address || ""} onChange={change} /></label><label className="resource-checkbox"><input type="checkbox" name="is_active" checked={Boolean(form.is_active)} onChange={change} /> Dossier actif</label></>}
        {resource === "users" && <><label>Nom complet<input name="full_name" value={form.full_name || ""} onChange={change} required maxLength={150} /></label><label>E-mail<input type="email" name="email" value={form.email || ""} onChange={change} required /></label><label>Mot de passe temporaire<input type="password" name="password" value={form.password || ""} onChange={change} required minLength="8" maxLength="256" /></label></>}
        <button className="button button--dark" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : editing ? <Save size={16} /> : <Plus size={16} />}{saving ? "Enregistrement…" : editing ? "Enregistrer" : "Créer"}</button>
      </form>
    </section>}
    {resource === "certificates" && <section className="admin-section"><div className="admin-section-heading"><div><span className="section-kicker">Émission</span><h2>Créer un certificat</h2></div><Link className="text-action" to="/admin/manage/enrollments">Voir les demandes</Link></div><div className="admin-course-list">{enrollments.filter((item) => item.status === "approved" && !rows.some((cert) => cert.enrollment_id === item.id)).slice(0, 5).map((item) => <article key={item.id}><div><strong>{item.student_name} · {item.course_title}</strong><small>Demande {item.request_number}</small></div><button className="button button--dark button--small" onClick={() => generate(item.id)}><Plus size={15} /> Générer</button></article>)}{!enrollments.some((item) => item.status === "approved" && !rows.some((cert) => cert.enrollment_id === item.id)) && <p className="admin-empty">Aucune inscription approuvée en attente de certificat.</p>}</div></section>}
    {error && <div className="catalog-state catalog-state--error"><h3>Impossible de charger</h3><p>{error}</p><button className="button button--dark" onClick={load}>Réessayer</button></div>}
    {loading ? <div className="admin-loading"><LoaderCircle className="spin" /> Chargement…</div> : <section className="admin-section">
      <div className="admin-section-heading"><div><span className="section-kicker">Données</span><h2>{total} élément{total === 1 ? "" : "s"}</h2></div></div>
      <AdminTableFilters resource={resource} values={filterInputs} courses={courses} onChange={changeFilterInput} onSubmit={applyFilters} onClear={clearFilters} />
      <AdminResourceTable resource={resource} rows={rows} onEdit={startEdit} onRemove={setDeleteTarget} onDownload={download} onRevoke={revoke} onDecide={decideEnrollment} currentUserId={user?.id} canDeleteUsers={user?.role === "admin"} />
      <AdminPagination page={page} totalPages={totalPages} onChange={changePage} />
    </section>}
    {resource === "users" && <p className="form-notice">Les comptes créés reçoivent le rôle de membre d’équipe par défaut. Gardez le mot de passe temporaire confidentiel.</p>}
  </div></main>
    {deleteTarget && <AdminConfirmDialog
      resource={resource}
      recordName={deleteTarget.title || deleteTarget.full_name || `${deleteTarget.first_name || ""} ${deleteTarget.last_name || ""}`.trim()}
      busy={deleting}
      onCancel={() => setDeleteTarget(null)}
      onConfirm={() => remove(deleteTarget)}
    />}
  </div>;
}

export default AdminResourcePage;
