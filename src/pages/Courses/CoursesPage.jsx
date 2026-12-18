import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import CourseCard from "../../components/courses/CourseCard";
import CourseSkeleton from "../../components/courses/CourseSkeleton";
import CoursePagination from "../../components/courses/CoursePagination";
import PageMetadata from "../../components/PageMetadata";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import { learningPhotos } from "../../assets/learningPhotos";
import { getCourses } from "../../services/courseService";

const perPage = 9;

function CoursesPage() {
  const [page, setPage] = useState(1);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState({ key: "", courses: [], total: 0, totalPages: 1, error: false });
  const resultKey = `${page}:${search}:${retry}`;
  const loading = result.key !== resultKey;
  const courses = loading ? [] : result.courses;
  const error = !loading && result.error;
  const total = loading ? 0 : result.total;
  const totalPages = loading ? 1 : result.totalPages;

  useEffect(() => {
    let active = true;
    getCourses({ page, per_page: perPage, search: search || undefined })
      .then((data) => {
        if (!active) return;
        setResult({ key: resultKey, courses: data.items || [], total: data.total || 0, totalPages: data.total_pages || 1, error: false });
      })
      .catch(() => { if (active) setResult({ key: resultKey, courses: [], total: 0, totalPages: 1, error: true }); });
    return () => { active = false; };
  }, [page, search, retry, resultKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(draftSearch.trim());
    setRetry((value) => value + 1);
  };

  return (
    <div className="app-shell"><SiteHeader /><main>
      <PageMetadata
        title="Formations professionnelles | Catalogue EduTrain"
        description="Explorez le catalogue EduTrain, recherchez une formation et envoyez une demande d’inscription au centre."
      />
      <section className="catalog-hero"><div className="catalog-hero__copy"><span className="eyebrow"><span /> Le catalogue EduTrain</span><h1>Le savoir vous va <em>bien.</em></h1><p>Des formations concrètes pour découvrir, pratiquer et faire grandir vos compétences.</p><div className="catalog-hero__note"><Sparkles size={16} /> Choisissez un programme pour consulter son contenu et envoyer une demande.</div></div><div className="catalog-hero__image"><img src={learningPhotos[1].src} alt={learningPhotos[1].alt} fetchPriority="high" /><a href={learningPhotos[1].href} target="_blank" rel="noreferrer">Photo : {learningPhotos[1].credit}</a></div></section>
      <section className="catalog-content"><div className="catalog-toolbar"><div><span className="section-kicker">Explorer</span><h2>Formations disponibles</h2><p>{search ? `${total} résultat${total === 1 ? "" : "s"} pour « ${search} »` : `${total} programme${total === 1 ? "" : "s"} à découvrir`}</p></div><form className="catalog-search" onSubmit={submitSearch}><label htmlFor="course-search"><SlidersHorizontal size={15} /> Rechercher par sujet ou titre</label><div><Search size={18} /><input id="course-search" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} placeholder="Ex. bureautique, gestion…" /><button type="submit">Rechercher</button></div></form></div>
        {error ? <div className="catalog-state catalog-state--error"><h3>Impossible de charger le catalogue.</h3><p>Vérifiez la connexion au centre et réessayez.</p><button className="button button--dark" onClick={() => setRetry((value) => value + 1)}>Réessayer</button></div> : loading ? <div className="course-grid">{Array.from({ length: 6 }).map((_, i) => <CourseSkeleton key={i} />)}</div> : courses.length ? <div className="course-grid">{courses.map((course, index) => <CourseCard key={course.id} course={course} index={index} />)}</div> : <div className="catalog-state"><h3>{search ? "Aucun résultat pour cette recherche." : "Aucune formation publiée pour le moment."}</h3><p>{search ? "Essayez un autre mot-clé." : "Revenez bientôt pour découvrir les prochains programmes."}</p>{search && <button className="text-action" onClick={() => { setDraftSearch(""); setSearch(""); setPage(1); }}>Effacer la recherche</button>}</div>}
        {!loading && !error && courses.length > 0 && <CoursePagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />}
      </section>
    </main><SiteFooter /></div>
  );
}

export default CoursesPage;
