import { ChevronLeft, ChevronRight } from "lucide-react";

function AdminPagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="admin-pagination" aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft size={15} /> Précédent
      </button>
      <span>Page {page} sur {totalPages}</span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Suivant <ChevronRight size={15} />
      </button>
    </nav>
  );
}

export default AdminPagination;
