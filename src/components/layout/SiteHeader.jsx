import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, GraduationCap, Menu, X } from "lucide-react";

const navItems = [
  ["Accueil", "/"],
  ["Formations", "/courses"],
  ["Vérifier un certificat", "/verify"],
];

function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="site-header__inner" aria-label="Navigation principale">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand__mark"><GraduationCap size={21} strokeWidth={2.3} /></span>
          <span>Edu<span className="brand__accent">Train</span></span>
        </Link>
        <div className="site-header__links">
          {navItems.map(([label, to]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `site-nav-link${isActive ? " is-active" : ""}`}>{label}</NavLink>)}
        </div>
        <div className="site-header__actions">
          <Link className="site-header__login" to="/login">Espace centre</Link>
          <Link className="button button--dark button--small" to="/courses">Trouver une formation <ArrowUpRight size={15} /></Link>
        </div>
        <button className="mobile-menu-button" onClick={() => setOpen(!open)} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && <div className="mobile-nav">{navItems.map(([label, to]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}<Link to="/login" onClick={() => setOpen(false)}>Espace centre</Link><Link className="button button--dark" to="/courses" onClick={() => setOpen(false)}>Trouver une formation <ArrowUpRight size={16} /></Link></div>}
    </header>
  );
}

export default SiteHeader;
