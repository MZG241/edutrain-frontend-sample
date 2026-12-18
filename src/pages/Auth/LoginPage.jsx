import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import api from "../../services/api";

function LoginPage({ user, onLogin }) {
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/admin"} replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await api.post("/auth/login", {
        email: data.get("email"),
        password: data.get("password"),
      });
      onLogin(response.data);
      toast.success("Connexion réussie.");
    } catch (requestError) {
      const message = requestError.response?.data?.detail || "Connexion impossible. Réessayez.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="app-shell"><SiteHeader /><main className="login-page"><section className="login-card"><span className="verify-emblem"><LockKeyhole size={24} /></span><span className="section-kicker">Espace du centre</span><h1>Connexion à EduTrain</h1><p>Connectez-vous avec votre compte d’équipe pour consulter les demandes et gérer le centre.</p><form className="admin-login-form" onSubmit={submit}><label>Adresse e-mail<input name="email" type="email" autoComplete="username" required maxLength={150} /></label><label>Mot de passe<span className="password-input-wrap"><input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required maxLength={256} /><button className="password-toggle" type="button" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button--dark" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17} /> Connexion…</> : <><LockKeyhole size={16} /> Se connecter</>}</button></form><Link className="text-action login-back login-forgot" to="/forgot-password">Mot de passe oublié ?</Link><Link className="text-action login-back" to="/"><ArrowLeft size={16} /> Retour à l’accueil</Link></section></main><SiteFooter /></div>;
}

export default LoginPage;
