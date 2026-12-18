import { ArrowLeft, ArrowRight } from "lucide-react";

function CoursePagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return <nav className="pagination" aria-label="Pagination du catalogue"><button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}><ArrowLeft size={15} /> Précédent</button><span>Page <b>{currentPage}</b> sur {totalPages}</span><button disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>Suivant <ArrowRight size={15} /></button></nav>;
}

export default CoursePagination;
