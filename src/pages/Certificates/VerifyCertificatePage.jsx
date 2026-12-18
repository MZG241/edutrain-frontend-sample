import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, CircleHelp, ShieldCheck, ShieldX } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import PageMetadata from "../../components/PageMetadata";
import { verifyCertificate } from "../../services/courseService";

function VerifyCertificatePage() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(() => searchParams.get("code") || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(() => Boolean(searchParams.get("code")));
  const requestInFlight = useRef(false);

  const runVerification = useCallback(async (identifier) => {
    identifier = identifier.trim();
    if (!identifier || requestInFlight.current) return;
    requestInFlight.current = true;
    try {
      setResult(await verifyCertificate(identifier));
      setError("");
    } catch (requestError) {
      setError(requestError.response?.status === 404 ? "Aucun certificat ne correspond à ce numéro ou à ce code." : "La vérification est momentanément indisponible. Réessayez dans quelques instants.");
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const queryCode = searchParams.get("code");
    if (queryCode) {
      void Promise.resolve().then(() => runVerification(queryCode));
    }
  }, [searchParams, runVerification]);

  const submit = (event) => {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");
    runVerification(code);
  };

  return (
    <div className="app-shell"><PageMetadata title="Vérifier un certificat | EduTrain" description="Vérifiez le statut d’un certificat EduTrain à l’aide de son numéro ou de son code." /><SiteHeader /><main className="verify-page"><section className="verify-intro"><span className="verify-emblem"><ShieldCheck size={29} /></span><span className="section-kicker">Portail public</span><h1>Vérifier un <em>certificat.</em></h1><p>Consultez le statut et les informations essentielles d’un certificat EduTrain.</p><form className="verify-form" onSubmit={submit}><label htmlFor="verification-code">Numéro du certificat ou code de vérification</label><div><input id="verification-code" autoComplete="off" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Ex. EDT-2026-0001" required /><button className="button button--orange" type="submit" disabled={loading}>{loading ? "Vérification…" : "Vérifier"}<ArrowRight size={16} /></button></div><small>Saisissez le numéro imprimé sur le certificat ou son code de vérification.</small></form>
        {error && <div className="verify-result verify-result--invalid" role="alert"><ShieldX size={22} /><div><b>Certificat introuvable</b><p>{error}</p></div></div>}
        {result && <div className={`verify-result ${result.valid ? "verify-result--valid" : "verify-result--revoked"}`} role="status">{result.valid ? <BadgeCheck size={24} /> : <ShieldX size={24} />}<div><b>{result.valid ? "Certificat valide" : "Certificat révoqué"}</b><p>{result.message}</p><dl><div><dt>Numéro</dt><dd>{result.certificate_number}</dd></div>{result.beneficiary && <div><dt>Bénéficiaire</dt><dd>{result.beneficiary}</dd></div>}{result.course_title && <div><dt>Formation</dt><dd>{result.course_title}</dd></div>}{result.issue_date && <div><dt>Date d’émission</dt><dd><CalendarDays size={14} /> {new Date(result.issue_date).toLocaleDateString("fr-FR")}</dd></div>}</dl></div></div>}
      </section><aside className="verify-side"><div className="verify-side__top"><CircleHelp size={18} /><span>Besoin d’aide ?</span></div><h2>Où trouver le numéro ?</h2><p>Le numéro du certificat ou son code de vérification permet de consulter son statut et les informations essentielles associées.</p><div className="verify-side__sample"><div className="verify-side__sample-mark"><ShieldCheck size={23} /></div><div><small>NUMÉRO DE CERTIFICAT</small><b>EDT-2026-0001</b></div></div><Link to="/courses" className="underlined-link">Découvrir les formations <ArrowRight size={15} /></Link><Link to="/" className="back-link"><ArrowLeft size={14} /> Retour à l’accueil</Link></aside></main><SiteFooter /></div>
  );
}

export default VerifyCertificatePage;
