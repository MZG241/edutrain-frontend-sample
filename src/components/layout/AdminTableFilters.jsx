import { Filter, Search } from "lucide-react";

const activeStatusOptions = [
  ["", "Tous les statuts"],
  ["true", "Actifs"],
  ["false", "Inactifs"],
];

const statusOptions = {
  enrollments: [
    ["", "Tous les statuts"],
    ["pending", "En attente"],
    ["approved", "Acceptées"],
    ["rejected", "Refusées"],
    ["cancelled", "Annulées"],
  ],
  certificates: [
    ["", "Tous les statuts"],
    ["true", "Valides"],
    ["false", "Révoqués"],
  ],
};

const placeholders = {
  courses: "Titre, code ou description",
  trainers: "Nom, e-mail ou spécialité",
  students: "Nom, numéro, e-mail ou téléphone",
  enrollments: "Demande, apprenant ou formation",
  certificates: "Numéro, apprenant ou formation",
  users: "Nom ou adresse e-mail",
};

function AdminTableFilters({ resource, values, courses, onChange, onSubmit, onClear }) {
  const usesActiveStatus = ["courses", "trainers", "students", "users"].includes(resource);
  const statusList = statusOptions[resource] || (usesActiveStatus ? activeStatusOptions : null);

  return (
    <form className="admin-table-filters" onSubmit={onSubmit}>
      <label className="admin-table-filters__search">
        <span>Rechercher</span>
        <span className="admin-table-filters__input">
          <Search size={16} />
          <input
            type="search"
            value={values.search}
            onChange={(event) => onChange("search", event.target.value)}
            placeholder={placeholders[resource] || "Rechercher"}
          />
        </span>
      </label>
      {statusList && <label>
        <span>État</span>
        <select value={values.status} onChange={(event) => onChange("status", event.target.value)}>
          {statusList.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>}
      {resource === "students" && <label>
        <span>Niveau d’études</span>
        <select value={values.education_level} onChange={(event) => onChange("education_level", event.target.value)}>
          <option value="">Tous les niveaux</option>
          <option value="bepc">BEPC</option>
          <option value="baccalaureate">Baccalauréat</option>
          <option value="bachelor">Licence</option>
          <option value="master">Master</option>
          <option value="phd">Doctorat / PhD</option>
          <option value="other">Autre</option>
        </select>
      </label>}
      {["students", "enrollments"].includes(resource) && <label>
        <span>Formation</span>
        <select value={values.course_id} onChange={(event) => onChange("course_id", event.target.value)}>
          <option value="">Toutes les formations</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
      </label>}
      {resource === "users" && <label>
        <span>Rôle</span>
        <select value={values.role} onChange={(event) => onChange("role", event.target.value)}>
          <option value="">Tous les rôles</option>
          <option value="staff">Équipe</option>
          <option value="admin">Administrateur</option>
        </select>
      </label>}
      <div className="admin-table-filters__actions">
        <button className="button button--dark button--small" type="submit"><Filter size={14} /> Filtrer</button>
        <button className="admin-table-filters__clear" type="button" onClick={onClear}>Effacer</button>
      </div>
    </form>
  );
}

export default AdminTableFilters;
