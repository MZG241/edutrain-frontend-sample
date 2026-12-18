import { useState } from "react";
import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import SiteFooter from "../../components/layout/SiteFooter";
import SiteHeader from "../../components/layout/SiteHeader";
import api from "../../services/api";

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await api.post("/auth/password-reset/request", {
        email: form.get("email"),
      });
      setMessage(response.data.message);
    } catch (requestError) {
      const detail = requestError.response?.data?.detail || "La demande de réinitialisation a échoué.";
      setError(detail);
      toast.error(detail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="login-page">
        <section className="login-card">
          <span className="verify-emblem"><Mail size={24} /></span>
          <span className="section-kicker">Récupération du compte</span>
          <h1>Mot de passe oublié ?</h1>
          <p>Indiquez l’adresse e-mail du compte administrateur. Si elle correspond à un compte actif, un lien temporaire sera envoyé.</p>
          <form className="admin-login-form" onSubmit={submit}>
            <label>Adresse e-mail<input name="email" type="email" autoComplete="email" required maxLength={150} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            {message && <p className="form-notice" role="status">{message}</p>}
            <button className="button button--dark" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17} /> Envoi…</> : <><Mail size={16} /> Envoyer le lien</>}</button>
          </form>
          <Link className="text-action login-back" to="/login"><ArrowLeft size={16} /> Retour à la connexion</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default ForgotPasswordPage;
