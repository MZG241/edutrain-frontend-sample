import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ImagePlus, LoaderCircle, Palette, Save, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdminSidebar from "../../components/layout/AdminSidebar";
import { adminApi } from "../../services/adminService";

const initialSettings = {
  company_name: "EduTrain",
  logo_url: null,
  signature_url: null,
  certificate_label: "CERTIFICAT DE RÉUSSITE",
  certificate_title: "Certificat de formation",
  certificate_intro: "Ce certificat est délivré à",
  certificate_completion_text: "pour avoir suivi et validé la formation",
  certificate_accent_color: "#df704b",
  certificate_signatory_name: "",
  certificate_logo_size: 68,
};

function getCertificateHeadings(label, title) {
  const getCategory = (value) => {
    const normalized = String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLocaleLowerCase("fr");
    return ["certificat", "attestation", "diplome"].find(
      (category) => normalized === category || normalized.startsWith(`${category} `),
    );
  };
  const labelCategory = getCategory(label);
  const titleCategory = getCategory(title);

  if (labelCategory && labelCategory === titleCategory) {
    return {
      label: "",
      title: label.trim().length >= title.trim().length ? label : title,
    };
  }
  return { label, title };
}

function AdminCertificateSettingsPage({ user, onLogout }) {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [signatureHasDrawing, setSignatureHasDrawing] = useState(false);
  const signatureCanvasRef = useRef(null);
  const signatureDrawingRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await adminApi.organization();
      setSettings({ ...initialSettings, ...profile });
      setError("");
    } catch (requestError) {
      if (requestError.response?.status === 401 || requestError.response?.status === 403) onLogout();
      setError(requestError.response?.data?.detail || "Impossible de charger le modèle du certificat.");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  function change(event) {
    const { name, value } = event.target;
    setSettings((current) => ({ ...current, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await adminApi.updateOrganization({
        company_name: settings.company_name.trim(),
        certificate_label: settings.certificate_label.trim(),
        certificate_title: settings.certificate_title.trim(),
        certificate_intro: settings.certificate_intro.trim(),
        certificate_completion_text: settings.certificate_completion_text.trim(),
        certificate_accent_color: settings.certificate_accent_color,
        certificate_signatory_name: String(settings.certificate_signatory_name || "").trim() || null,
        certificate_logo_size: Number(settings.certificate_logo_size),
      });
      setSettings((current) => ({ ...current, ...updated }));
      toast.success("Le modèle du certificat a été enregistré.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Enregistrement du certificat impossible.");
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
      const updated = await adminApi.uploadOrganizationLogo(file);
      setSettings((current) => ({ ...current, ...updated }));
      toast.success("Le logo du certificat a été remplacé.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Téléversement du logo impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function uploadSignature(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      toast.error("Choisissez une image PNG, JPEG ou WebP de 2 Mo maximum.");
      event.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const updated = await adminApi.uploadOrganizationSignature(file);
      setSettings((current) => ({ ...current, ...updated }));
      toast.success("La signature a été ajoutée au modèle.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Téléversement de la signature impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function removeSignature() {
    setUploading(true);
    try {
      const updated = await adminApi.deleteOrganizationSignature();
      setSettings((current) => ({ ...current, ...updated }));
      toast.success("La signature a été retirée du modèle.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || "Suppression de la signature impossible.");
    } finally {
      setUploading(false);
    }
  }

  function getSignaturePoint(event) {
    const canvas = signatureCanvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
      y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
    };
  }

  function startSignatureDrawing(event) {
    event.preventDefault();
    const canvas = signatureCanvasRef.current;
    const context = canvas.getContext("2d");
    const point = getSignaturePoint(event);
    canvas.setPointerCapture(event.pointerId);
    context.strokeStyle = "#20372f";
    context.fillStyle = "#20372f";
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(point.x, point.y);
    signatureDrawingRef.current = true;
    setSignatureHasDrawing(true);
  }

  function continueSignatureDrawing(event) {
    if (!signatureDrawingRef.current) return;
    const context = signatureCanvasRef.current.getContext("2d");
    const point = getSignaturePoint(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  }

  function stopSignatureDrawing() {
    signatureDrawingRef.current = false;
  }

  function clearSignatureDrawing() {
    const canvas = signatureCanvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    setSignatureHasDrawing(false);
  }

  async function saveDrawnSignature() {
    if (!signatureHasDrawing) return;
    setUploading(true);
    try {
      const blob = await new Promise((resolve) => {
        signatureCanvasRef.current.toBlob(resolve, "image/png");
      });
      if (!blob) throw new Error("Impossible de préparer l’image de la signature.");
      const file = new File([blob], "signature-certificat.png", { type: "image/png" });
      const updated = await adminApi.uploadOrganizationSignature(file);
      setSettings((current) => ({ ...current, ...updated }));
      toast.success("La signature dessinée a été enregistrée.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.detail || requestError.message || "Enregistrement de la signature impossible.");
    } finally {
      setUploading(false);
    }
  }

  const certificateHeadings = getCertificateHeadings(
    settings.certificate_label || "Titre du certificat",
    settings.certificate_title || "Titre principal",
  );

  return (
    <div className="admin-shell">
      <AdminSidebar user={user} onLogout={onLogout} />
      <main className="admin-main">
        <div className="admin-page">
          <div className="admin-heading">
            <div>
              <Link className="back-link" to="/admin"><ArrowLeft size={15} /> Tableau de bord</Link>
              <h1>Personnaliser le certificat</h1>
              <p>Modifiez les textes, la couleur et le logo utilisés sur les prochains certificats PDF.</p>
            </div>
            <Link className="text-action" to="/admin/manage/organization">Modifier les coordonnées du centre</Link>
          </div>
          {loading ? <div className="admin-loading"><LoaderCircle className="spin" /> Chargement…</div> : error
            ? <div className="catalog-state catalog-state--error"><h3>Chargement interrompu</h3><p>{error}</p><button className="button button--dark" onClick={load}>Réessayer</button></div>
            : (
            <div className="certificate-editor">
              <section className="admin-section resource-form-section">
                <div className="admin-section-heading">
                  <div><span className="section-kicker">Éditeur</span><h2>Contenu et apparence</h2></div>
                </div>
                <div className="organization-logo">
                  {settings.logo_url
                    ? <img src={settings.logo_url} alt={`Logo de ${settings.company_name}`} />
                    : <div className="organization-logo__empty"><ImagePlus size={27} /><span>Aucun logo</span></div>}
                  <label className="button button--cream" htmlFor="certificate-logo-upload">
                    {uploading ? <LoaderCircle className="spin" size={16} /> : <ImagePlus size={16} />}
                    {uploading ? "Téléversement…" : "Changer le logo"}
                  </label>
                  <input id="certificate-logo-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadLogo} disabled={uploading} />
                  <small>Ce logo est aussi utilisé dans l’identité du centre. PNG, JPEG ou WebP — 2 Mo maximum.</small>
                </div>
                <div className="organization-logo certificate-signature-upload">
                  {settings.signature_url
                    ? <img src={settings.signature_url} alt="Signature utilisée sur le certificat" />
                    : <div className="organization-logo__empty"><ImagePlus size={27} /><span>Aucune signature</span></div>}
                  <label className="button button--cream" htmlFor="certificate-signature-upload">
                    {uploading ? <LoaderCircle className="spin" size={16} /> : <ImagePlus size={16} />}
                    {uploading ? "Traitement…" : settings.signature_url ? "Changer la signature" : "Ajouter une signature"}
                  </label>
                  <input id="certificate-signature-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadSignature} disabled={uploading} />
                  {settings.signature_url && <button className="certificate-signature-remove" type="button" onClick={removeSignature} disabled={uploading}>Retirer</button>}
                  <small>Une signature scannée sur fond transparent (PNG) donne le meilleur rendu. Taille maximale : 2 Mo.</small>
                </div>
                <div className="certificate-signature-pad">
                  <label htmlFor="certificate-signature-pad">Ou dessinez la signature ici</label>
                  <canvas
                    ref={signatureCanvasRef}
                    id="certificate-signature-pad"
                    width="600"
                    height="180"
                    aria-label="Zone pour dessiner la signature du certificat"
                    onPointerDown={startSignatureDrawing}
                    onPointerMove={continueSignatureDrawing}
                    onPointerUp={stopSignatureDrawing}
                    onPointerCancel={stopSignatureDrawing}
                  />
                  <div className="certificate-signature-pad__actions">
                    <button className="button button--cream button--small" type="button" onClick={clearSignatureDrawing} disabled={!signatureHasDrawing || uploading}><Trash2 size={14} /> Effacer le dessin</button>
                    <button className="button button--dark button--small" type="button" onClick={saveDrawnSignature} disabled={!signatureHasDrawing || uploading}>
                      {uploading ? <LoaderCircle className="spin" size={14} /> : <Save size={14} />}
                      {uploading ? "Enregistrement…" : "Utiliser cette signature"}
                    </button>
                  </div>
                  <small>Utilisez la souris ou votre doigt sur écran tactile.</small>
                </div>
                <form className="resource-form" onSubmit={save}>
                  <label className="resource-form-wide">Nom du centre<input name="company_name" value={settings.company_name} onChange={change} maxLength={150} required /></label>
                  <label>Petit titre<input name="certificate_label" value={settings.certificate_label} onChange={change} maxLength={80} required /></label>
                  <label>Titre principal<input name="certificate_title" value={settings.certificate_title} onChange={change} maxLength={100} required /></label>
                  <label className="resource-form-wide">Phrase d’introduction<input name="certificate_intro" value={settings.certificate_intro} onChange={change} maxLength={120} required /></label>
                  <label className="resource-form-wide">Phrase de réussite<input name="certificate_completion_text" value={settings.certificate_completion_text} onChange={change} maxLength={200} required /></label>
                  <label className="resource-form-wide">Nom du responsable signataire<input name="certificate_signatory_name" value={settings.certificate_signatory_name || ""} onChange={change} maxLength={150} placeholder="Ex. Marie Dupont" /></label>
                  <label className="resource-form-wide certificate-logo-size">Taille du logo sur le certificat
                    <span><input type="range" name="certificate_logo_size" min="40" max="130" step="2" value={settings.certificate_logo_size} onChange={change} /><strong>{settings.certificate_logo_size} pt</strong></span>
                  </label>
                  <label className="certificate-color-field">Couleur d’accent
                    <span><input type="color" name="certificate_accent_color" value={settings.certificate_accent_color} onChange={change} /><code>{settings.certificate_accent_color}</code></span>
                  </label>
                  <button className="button button--dark" disabled={saving}>
                    {saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
                    {saving ? "Enregistrement…" : "Enregistrer le modèle"}
                  </button>
                </form>
              </section>
              <section className="certificate-preview-panel" aria-label="Aperçu du certificat">
                <div className="admin-section-heading">
                  <div><span className="section-kicker"><Palette size={13} /> Aperçu</span><h2>Votre certificat</h2></div>
                </div>
                <article className="certificate-preview" style={{ "--certificate-accent": settings.certificate_accent_color }}>
                  <div className="certificate-preview__topline" />
                  <header>
                    {settings.logo_url && <img src={settings.logo_url} alt="" style={{ width: `${Math.min(settings.certificate_logo_size * 0.72, 90)}px`, height: `${Math.min(settings.certificate_logo_size * 0.72, 90)}px` }} />}
                    <strong>{settings.company_name || "Nom du centre"}</strong>
                  </header>
                  {certificateHeadings.label && <span className="certificate-preview__label">{certificateHeadings.label}</span>}
                  <h3>{certificateHeadings.title}</h3>
                  <p>{settings.certificate_intro || "Phrase d’introduction"}</p>
                  <strong className="certificate-preview__beneficiary">Nom du bénéficiaire</strong>
                  <p>{settings.certificate_completion_text || "Phrase de réussite"}</p>
                  <strong className="certificate-preview__course">Nom de la formation</strong>
                  <footer>
                    <div className="certificate-preview__metadata"><span>Numéro du certificat : EDT-2026-0001</span><span>Date d’émission : 18/12/2026</span></div>
                    {settings.signature_url && <div className="certificate-preview__signature"><img src={settings.signature_url} alt="" />{settings.certificate_signatory_name && <strong>{settings.certificate_signatory_name}</strong>}<span>Le responsable</span></div>}
                  </footer>
                </article>
                <p className="certificate-preview-panel__note">L’aperçu est indicatif. Les informations de l’apprenant, de la formation et la date seront remplacées à la génération du PDF.</p>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminCertificateSettingsPage;
