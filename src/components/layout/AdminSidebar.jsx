import { useState } from "react";
import { BookOpen, Building2, ClipboardList, FileBadge2, FilePenLine, GraduationCap, LayoutDashboard, LogOut, Menu, UserRound, Users, X } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/admin/manage/courses", label: "Formations", icon: BookOpen },
  { to: "/admin/manage/enrollments", label: "Demandes", icon: ClipboardList },
  { to: "/admin/manage/trainers", label: "Formateurs", icon: Users },
  { to: "/admin/manage/students", label: "Apprenants", icon: GraduationCap },
  { to: "/admin/manage/certificates", label: "Certificats", icon: FileBadge2 },
  { to: "/admin/manage/certificate-settings", label: "Modifier le certificat", icon: FilePenLine },
  { to: "/admin/manage/users", label: "Comptes équipe", icon: Users },
  { to: "/admin/manage/organization", label: "Identité du centre", icon: Building2 },
];

function AdminSidebar({ user, onLogout }) {
  const [navigationOpen, setNavigationOpen] = useState(false);

  return (
    <aside className={`admin-sidebar${navigationOpen ? " is-open" : ""}`}>
      <div className="admin-sidebar__top">
        <NavLink className="admin-sidebar__brand" to="/admin" onClick={() => setNavigationOpen(false)}>
          <span className="admin-sidebar__mark">E</span>
          <span><strong>EduTrain</strong><small>Administration</small></span>
        </NavLink>
        <button
          className="admin-sidebar__menu-toggle"
          type="button"
          aria-label={navigationOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={navigationOpen}
          aria-controls="admin-primary-navigation"
          onClick={() => setNavigationOpen((open) => !open)}
        >
          {navigationOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <nav id="admin-primary-navigation" className="admin-sidebar__nav" aria-label="Navigation de l’administration" onClick={() => setNavigationOpen(false)}>
        <NavLink to="/admin" end className={({ isActive }) => `admin-sidebar__link${isActive ? " is-active" : ""}`}>
          <LayoutDashboard size={17} /> Tableau de bord
        </NavLink>
        <NavLink to="/admin/profile" className={({ isActive }) => `admin-sidebar__link${isActive ? " is-active" : ""}`}>
          <UserRound size={17} /> Mon profil
        </NavLink>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `admin-sidebar__link${isActive ? " is-active" : ""}`}>
            <Icon size={17} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        {user?.full_name && <span className="admin-sidebar__user">{user.full_name}</span>}
        <button className="admin-sidebar__logout" onClick={onLogout}><LogOut size={16} /> Déconnexion</button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
