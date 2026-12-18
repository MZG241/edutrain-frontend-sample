import { useState } from "react";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import SiteFooter from "../../components/layout/SiteFooter";
import SiteHeader from "../../components/layout/SiteHeader";
import api from "../../services/api";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmation")) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setBusy(true);
    try {
      await api.post("/auth/password-reset/confirm", { token, password });
      setComplete(true);
      toast.success("Votre mot de passe a été réinitialisé.");
    } catch (requestError) {
      const detail = requestError.response?.data?.detail || "Ce lien de réinitialisation est invalide ou expiré.";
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
          <span className="verify-emblem"><LockKeyhole size={24} /></span>
          <span className="section-kicker">Sécurité du compte</span>
          <h1>Nouveau mot de passe</h1>
          {!token ? <p className="form-error" role="alert">Le lien ne contient pas de jeton de réinitialisation.</p> : complete ? <p className="form-notice" role="status">Le nouveau mot de passe est actif. Vous pouvez vous connecter.</p> : <form className="admin-login-form" onSubmit={submit}>
            <label>Nouveau mot de passe<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
            <label>Confirmer le mot de passe<input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17} /> Mise à jour…</> : <><LockKeyhole size={16} /> Réinitialiser</>}</button>
          </form>}
          <Link className="text-action login-back" to="/login"><ArrowLeft size={16} /> Retour à la connexion</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default ResetPasswordPage;
