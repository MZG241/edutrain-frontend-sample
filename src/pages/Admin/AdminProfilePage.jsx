import { useState } from "react";
import { ArrowLeft, LoaderCircle, Save, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdminSidebar from "../../components/layout/AdminSidebar";
import api from "../../services/api";

function AdminProfilePage({ user, onLogout, onUpdateUser }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    current_password: "",
    new_password: "",
  });
  const [saving, setSaving] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (form.new_password && !form.current_password) {
      toast.error("Saisissez votre mot de passe actuel pour le modifier.");
      return;
    }
    if (form.current_password && !form.new_password) {
      toast.error("Saisissez le nouveau mot de passe souhaité.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
      };
      if (form.new_password) {
        payload.current_password = form.current_password;
        payload.new_password = form.new_password;
      }
      const { data } = await api.patch("/auth/me", payload);
      onUpdateUser(data);
      setForm((current) => ({
        ...current,
        full_name: data.full_name,
        email: data.email,
        current_password: "",
        new_password: "",
      }));
      toast.success("Votre profil a été mis à jour.");
    } catch (requestError) {
      if (requestError.response?.status === 401) onLogout();
      toast.error(requestError.response?.data?.detail || "Mise à jour du profil impossible.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-shell">
      <AdminSidebar user={user} onLogout={onLogout} />
      <main className="admin-main">
        <div className="admin-page">
          <div className="admin-heading">
            <div>
              <Link className="back-link" to="/admin"><ArrowLeft size={15} /> Tableau de bord</Link>
              <h1>Mon profil</h1>
              <p>Consultez et mettez à jour les informations de votre compte.</p>
            </div>
          </div>
          <section className="admin-section resource-form-section admin-profile-card">
            <div className="admin-section-heading">
              <div><span className="section-kicker">Compte connecté</span><h2><UserRound size={20} /> Informations personnelles</h2></div>
              <span className="status-pill status-pill--approved">{user?.role === "admin" ? "Administrateur" : "Équipe"}</span>
            </div>
            <form className="resource-form" onSubmit={submit}>
              <label>Nom complet<input name="full_name" value={form.full_name} onChange={change} maxLength={150} required /></label>
              <label>Adresse e-mail<input name="email" type="email" value={form.email} onChange={change} maxLength={150} required /></label>
              <div className="admin-profile-password-note resource-form-wide">Laissez les champs de mot de passe vides si vous ne souhaitez pas le modifier.</div>
              <label>Mot de passe actuel<input name="current_password" type="password" value={form.current_password} onChange={change} autoComplete="current-password" /></label>
              <label>Nouveau mot de passe<input name="new_password" type="password" value={form.new_password} onChange={change} minLength={8} maxLength={256} autoComplete="new-password" /></label>
              <button className="button button--dark" type="submit" disabled={saving}>
                {saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
                {saving ? "Enregistrement…" : "Enregistrer mon profil"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default AdminProfilePage;
