import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, LoaderCircle, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdminSidebar from "../../components/layout/AdminSidebar";
import { adminApi } from "../../services/adminService";

const emptyProfile = {
  company_name: "",
  description: "",
  address: "",
  email: "",
  phone: "",
  website: "",
  registration_number: "",
  logo_url: null,
};

function AdminOrganizationPage({ user, onLogout }) {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await adminApi.organization();
      setProfile({ ...emptyProfile, ...data });
      setError("");
    } catch (requestError) {
      if (requestError.response?.status === 401 || requestError.response?.status === 403) onLogout();
      setError(requestError.response?.data?.detail || "Impossible de charger les informations du centre.");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  function change(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await adminApi.updateOrganization({
        company_name: profile.company_name.trim(),
        description: profile.description || null,
        address: profile.address || null,
        email: profile.email || null,
        phone: profile.phone || null,
        website: profile.website || null,
        registration_number: profile.registration_number || null,
      });
      setProfile((current) => ({ ...current, ...saved }));
      toast.success("Les informations du centre sont enregistrées.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadLogo(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      toast.error("Choisissez une image PNG, JPEG ou WebP de 2 Mo maximum.");
      event.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const saved = await adminApi.uploadOrganizationLogo(file);
      setProfile((current) => ({ ...current, ...saved }));
      toast.success("Le logo du centre est téléversé.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Téléversement du logo impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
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
            <h1>Identité du centre</h1>
            <p>Ces informations apparaissent sur les certificats EduTrain.</p>
          </div>
        </div>
        {error && <div className="catalog-state catalog-state--error"><h3>Chargement interrompu</h3><p>{error}</p><button className="button button--dark" onClick={load}>Réessayer</button></div>}
        {loading ? <div className="admin-loading"><LoaderCircle className="spin" /> Chargement…</div> : <section className="admin-section resource-form-section">
          <div className="organization-logo">
            {profile.logo_url ? <img src={profile.logo_url} alt={`Logo de ${profile.company_name || "l’entreprise"}`} /> : <div className="organization-logo__empty"><ImagePlus size={27} /><span>Aucun logo</span></div>}
            <label className="button button--cream" htmlFor="organization-logo-upload">{uploading ? <LoaderCircle className="spin" size={16} /> : <ImagePlus size={16} />}{uploading ? "Téléversement…" : "Téléverser un logo"}</label>
            <input id="organization-logo-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadLogo} disabled={uploading} />
            <small>PNG, JPEG ou WebP — 2 Mo maximum.</small>
          </div>
          <form className="resource-form" onSubmit={submit}>
            <label>Nom de l’entreprise<input name="company_name" value={profile.company_name} onChange={change} required maxLength={150} /></label>
            <label>E-mail de contact<input name="email" type="email" value={profile.email || ""} onChange={change} maxLength={150} /></label>
            <label>Téléphone<input name="phone" value={profile.phone || ""} onChange={change} maxLength={30} /></label>
            <label>Site web<input name="website" type="url" value={profile.website || ""} onChange={change} maxLength={255} /></label>
            <label className="resource-form-wide">Description courte<textarea name="description" value={profile.description || ""} onChange={change} rows="3" maxLength={300} /></label>
            <label className="resource-form-wide">Adresse<input name="address" value={profile.address || ""} onChange={change} maxLength={255} /></label>
            <label className="resource-form-wide">Numéro d’enregistrement légal<input name="registration_number" value={profile.registration_number || ""} onChange={change} maxLength={100} /></label>
            <button className="button button--dark" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}{saving ? "Enregistrement…" : "Enregistrer les informations"}</button>
          </form>
        </section>}
        </div>
      </main>
    </div>
  );
}

export default AdminOrganizationPage;
