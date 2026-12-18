import { Link } from "react-router-dom";
import { ArrowUpRight, GraduationCap } from "lucide-react";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__brand"><Link className="brand brand--footer" to="/"><span className="brand__mark"><GraduationCap size={20} /></span><span>Edu<span className="brand__accent">Train</span></span></Link><p>Des formations concrètes pour apprendre, progresser et construire la suite.</p></div>
        <div className="site-footer__col"><p className="site-footer__label">Découvrir</p><Link to="/courses">Toutes les formations <ArrowUpRight size={14} /></Link><Link to="/#approche">Notre approche</Link></div>
        <div className="site-footer__col"><p className="site-footer__label">Accès rapide</p><Link to="/verify">Vérifier un certificat</Link><Link to="/login">Espace centre</Link></div>
      </div>
      <div className="site-footer__bottom"><span>© {new Date().getFullYear()} EduTrain. Tous droits réservés.</span><span>Apprendre aujourd’hui, réussir demain.</span></div>
    </footer>
  );
}

export default SiteFooter;
