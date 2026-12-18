import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, GraduationCap, LoaderCircle, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import PageMetadata from "../../components/PageMetadata";
import { getCourseBySlug, requestEnrollment } from "../../services/courseService";
import { formatCourseDuration, formatFcfa } from "../../utils/courseDisplay";

function CourseDetailsPage() {
  const { slug } = useParams();
  const [result, setResult] = useState({ slug: null, course: null, error: false });
  const [sending, setSending] = useState(false);
  const [request, setRequest] = useState(null);
  const [formError, setFormError] = useState("");
  const loading = result.slug !== slug;
  const course = loading ? null : result.course;
  const fetchError = !loading && result.error;
  useEffect(() => {
    let active = true;
    getCourseBySlug(slug)
      .then((data) => { if (active) setResult({ slug, course: data, error: false }); })
      .catch(() => { if (active) setResult({ slug, course: null, error: true }); });
    return () => { active = false; };
  }, [slug]);

  const submitRequest = async (event) => {
    event.preventDefault();
    if (!course || sending) return;
    setSending(true);
    setFormError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await requestEnrollment({
        course_slug: course.slug,
        first_name: form.get("first_name").trim(),
        last_name: form.get("last_name").trim(),
        email: form.get("email").trim(),
        phone: form.get("phone").trim() || null,
        education_level: form.get("education_level"),
      });
      setRequest(response);
      toast.success("Votre demande a été envoyée au centre.");
      formElement.reset();
    } catch (error) {
      const message = error.response?.data?.detail || "La demande n’a pas pu être envoyée. Réessayez dans un instant.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="app-shell"><PageMetadata
      title={course ? `${course.title} | Formation EduTrain` : "Détail d’une formation | EduTrain"}
      description={course
        ? course.short_description || course.description || `Découvrez ${course.title}, sa durée et les informations pour demander une inscription auprès du centre.`
        : "Consultez les informations d’une formation proposée par EduTrain."}
      image={course?.thumbnail_url}
    /><SiteHeader /><main className="course-detail-page">
      {loading ? <div className="page-loading"><span className="spinner" /> Chargement de la formation…</div> : fetchError || !course ? <section className="detail-not-found"><span className="section-kicker">Catalogue EduTrain</span><h1>Cette formation n’est pas disponible.</h1><p>Elle a peut-être été retirée du catalogue. Consulte les autres programmes proposés.</p><Link className="button button--dark" to="/courses"><ArrowLeft size={16} /> Retour au catalogue</Link></section> : <>
        <section className="detail-hero"><div className="detail-hero__copy"><Link to="/courses" className="back-link"><ArrowLeft size={15} /> Toutes les formations</Link><span className="eyebrow"><span /> Programme de formation</span><h1>{course.title}</h1><p>{course.description || "Une formation pour enrichir vos compétences et avancer dans votre parcours."}</p><div className="detail-meta"><span><Clock3 size={16} /> {formatCourseDuration(course)}</span><span><GraduationCap size={17} /> Réf. {course.code}</span><strong>{formatFcfa(course.price)}</strong></div></div><div className="detail-hero__photo"><img src={course.thumbnail_url || "/course-placeholder.svg"} alt={`Illustration de la formation ${course.title}`} /></div></section>
        <section className="detail-content"><div className="detail-program"><span className="section-kicker">Votre prochaine étape</span><h2>Apprendre en faisant.<br /><em>Progresser durablement.</em></h2><p className="detail-description">{course.description || "Les informations détaillées sur le programme et ses modalités sont disponibles auprès du centre de formation."}</p><div className="detail-includes"><div><CheckCircle2 size={18} /><span>Un programme présenté par le centre</span></div><div><CheckCircle2 size={18} /><span>Une demande transmise directement à EduTrain</span></div><div><CheckCircle2 size={18} /><span>Un suivi de votre demande par le centre</span></div></div><p className="detail-code">Code formation <b>{course.code}</b></p></div>
          <aside className="enrollment-card" id="inscription"><div className="enrollment-card__head"><span className="enrollment-card__icon"><UserRound size={20} /></span><div><span className="section-kicker">Intéressé·e ?</span><h2>Demander une inscription</h2></div></div>{request ? <div className="request-success"><CheckCircle2 size={35} /><h3>Votre demande est transmise.</h3><p>Le centre pourra vous recontacter au sujet de cette formation.</p><span>Numéro de demande : <b>{request.request_number}</b></span><button onClick={() => setRequest(null)}>Envoyer une autre demande</button></div> : <form className="enrollment-form" onSubmit={submitRequest}><p>Indiquez vos coordonnées. Le centre examinera votre demande.</p><div className="form-row"><label>Prénom<input name="first_name" autoComplete="given-name" required minLength={1} maxLength={100} /></label><label>Nom<input name="last_name" autoComplete="family-name" required minLength={1} maxLength={100} /></label></div><label>Adresse e-mail<span className="input-with-icon"><Mail size={16} /><input type="email" name="email" autoComplete="email" required maxLength={150} placeholder="vous@exemple.com" /></span></label><label>Téléphone <small>(facultatif)</small><input type="tel" name="phone" autoComplete="tel" maxLength={30} placeholder="+241 …" /></label><label>Niveau d’études<select name="education_level" required defaultValue=""><option value="" disabled>Choisir votre niveau</option><option value="bepc">BEPC</option><option value="baccalaureate">Baccalauréat</option><option value="bachelor">Licence</option><option value="master">Master</option><option value="phd">Doctorat / PhD</option><option value="other">Autre</option></select></label>{formError && <p className="form-error" role="alert">{formError}</p>}<button className="button button--orange enrollment-submit" type="submit" disabled={sending}>{sending ? <><LoaderCircle className="spin" size={17} /> Envoi en cours…</> : <>Envoyer ma demande <ArrowRight size={16} /></>}</button><small className="form-privacy">Vos coordonnées et votre niveau d’études sont transmis au centre uniquement pour traiter cette demande.</small></form>}</aside>
        </section>
      </>}
    </main><SiteFooter /></div>
  );
}

export default CourseDetailsPage;
