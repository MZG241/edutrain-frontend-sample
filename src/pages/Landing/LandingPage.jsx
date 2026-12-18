import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight, Award, BookOpenCheck, Check, ChevronDown, CirclePlay, GraduationCap, MoveUpRight, UsersRound } from "lucide-react";
import CourseCard from "../../components/courses/CourseCard";
import CourseSkeleton from "../../components/courses/CourseSkeleton";
import PageMetadata from "../../components/PageMetadata";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import { learningPhotos } from "../../assets/learningPhotos";
import { getCourses } from "../../services/courseService";

const faqs = [
  ["Comment découvrir les formations ?", "Parcourez le catalogue et ouvrez une fiche pour consulter son descriptif et sa durée."],
  ["Comment demander une inscription ?", "Sur la fiche d’une formation, remplissez le formulaire avec vos coordonnées. Le centre pourra ensuite examiner votre demande."],
  ["Où ont lieu les formations ?", "Les modalités précises sont communiquées par le centre pour chaque programme."],
  ["Comment vérifier un certificat ?", "Saisissez ou collez le code de vérification figurant sur le certificat dans la page dédiée."],
];

function LandingPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let active = true;
    getCourses({ page: 1, per_page: 3 })
      .then((data) => { if (active) setCourses(data.items || []); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="app-shell">
      <PageMetadata
        title="EduTrain | Plateforme pour centres de formation"
        description="Présentez vos formations, centralisez les demandes d’inscription et suivez les apprenants avec EduTrain."
      />
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-section__grain" />
          <div className="hero-section__inner">
            <div className="hero-copy">
              <div className="eyebrow"><span /> Formation · Progression · Avenir</div>
              <h1>Le prochain chapitre de votre parcours <em>commence ici.</em></h1>
              <p className="hero-copy__lead">Des formations pensées pour apprendre en faisant, partager ses idées et développer des compétences qui ouvrent de nouvelles possibilités.</p>
              <div className="hero-copy__actions"><Link className="button button--orange" to="/courses">Explorer les formations <ArrowRight size={17} /></Link><a className="text-action" href="#approche">Découvrir EduTrain <ArrowDown size={15} /></a></div>
              <div className="hero-points"><span><Check size={15} /> Programmes concrets</span><span><Check size={15} /> Apprentissage accompagné</span></div>
            </div>
            <div className="hero-visual">
              <img src={learningPhotos[0].src} alt={learningPhotos[0].alt} fetchPriority="high" />
              <div className="hero-visual__wash" />
              <div className="hero-note"><span className="hero-note__icon"><UsersRound size={19} /></span><span><b>Apprendre ensemble</b><small>Échanger · pratiquer · progresser</small></span><MoveUpRight size={18} className="hero-note__arrow" /></div>
              <a className="photo-credit" href={learningPhotos[0].href} target="_blank" rel="noreferrer">Photo : {learningPhotos[0].credit}</a>
              <div className="hero-stamp"><GraduationCap size={27} /><span>CAP<br />SUR LA SUITE</span></div>
            </div>
          </div>
          <div className="hero-bottomline"><span>EduTrain</span><span>Un espace pour développer vos compétences</span><a href="#formations">Faire défiler <ArrowDown size={13} /></a></div>
        </section>

        <section className="intro-strip"><div className="intro-strip__inner"><span className="intro-strip__number">01</span><p>Le savoir prend tout son sens<br /><strong>quand il devient action.</strong></p><span className="intro-strip__rule" /><p className="intro-strip__aside">Explorez des programmes conçus pour vous aider à avancer, étape par étape.</p><BookOpenCheck className="intro-strip__icon" size={33} /></div></section>

        <section className="section courses-section" id="formations">
          <div className="section-heading"><div><span className="section-kicker">À vous de choisir</span><h2>Des formations pour<br /><em>voir plus loin.</em></h2></div><div className="section-heading__aside"><p>Découvrez les programmes disponibles et trouvez celui qui correspond à vos objectifs.</p><Link className="underlined-link" to="/courses">Voir tout le catalogue <ArrowUpRight size={17} /></Link></div></div>
          <div className="course-grid">{loading ? Array.from({ length: 3 }).map((_, i) => <CourseSkeleton key={i} />) : courses.length ? courses.map((course, i) => <CourseCard key={course.id} course={course} index={i} />) : <div className="empty-panel"><h3>{failed ? "Le catalogue est temporairement indisponible." : "Les prochaines formations arrivent bientôt."}</h3><p>{failed ? "Réessayez dans quelques instants." : "Revenez consulter cette page ou contactez le centre pour en savoir plus."}</p><Link className="underlined-link" to="/courses">Ouvrir le catalogue <ArrowRight size={16} /></Link></div>}</div>
        </section>

        <section className="approach-section" id="approche"><div className="approach-section__image"><img src={learningPhotos[2].src} alt={learningPhotos[2].alt} loading="lazy" /><a href={learningPhotos[2].href} target="_blank" rel="noreferrer">Photo : {learningPhotos[2].credit}</a><span className="image-caption">Le savoir se partage.</span></div><div className="approach-section__copy"><span className="section-kicker section-kicker--light">L’esprit EduTrain</span><h2>Apprendre, c’est aussi <em>prendre confiance.</em></h2><p>Une formation est un moment pour essayer, poser des questions et progresser à son rythme. EduTrain aide les centres à rendre leurs programmes accessibles et leurs parcours plus lisibles.</p><div className="approach-list"><div><span>01</span><p><b>Découvrir</b><small>Des programmes présentés clairement.</small></p></div><div><span>02</span><p><b>Pratiquer</b><small>Des compétences à mettre en mouvement.</small></p></div><div><span>03</span><p><b>Faire reconnaître</b><small>Un parcours que l’on peut valoriser.</small></p></div></div><Link className="button button--cream" to="/courses">Trouver mon prochain cours <ArrowRight size={17} /></Link></div></section>

        <section className="journey-section"><div className="journey-section__top"><span className="section-kicker">Un parcours simple</span><h2>De la curiosité<br />à <em>la compétence.</em></h2><p>Quelques étapes pour transformer une envie d’apprendre en nouvel élan.</p></div><div className="journey-steps"><article><span>01</span><CirclePlay size={23} /><h3>Choisir</h3><p>Explorez les formations et ouvrez le programme qui vous intéresse.</p></article><article><span>02</span><UsersRound size={23} /><h3>Demander</h3><p>Envoyez votre demande d’inscription au centre en quelques instants.</p></article><article><span>03</span><BookOpenCheck size={23} /><h3>Apprendre</h3><p>Progressez dans votre formation et développez de nouveaux savoir-faire.</p></article><article><span>04</span><Award size={23} /><h3>Valoriser</h3><p>Faites reconnaître votre parcours lorsqu’il est validé.</p></article></div></section>

        <section className="faq-section" id="faq"><div className="faq-section__intro"><span className="section-kicker">On vous répond</span><h2>Quelques questions,<br /><em>des réponses claires.</em></h2><p>Vous cherchez une information sur le fonctionnement d’EduTrain ?</p><Link to="/verify" className="underlined-link">Vérifier un certificat <ArrowUpRight size={16} /></Link></div><div className="faq-list">{faqs.map(([question, answer], index) => <article className={`faq-item${openFaq === index ? " is-open" : ""}`} key={question}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}><span>{question}</span><ChevronDown size={18} /></button>{openFaq === index && <p>{answer}</p>}</article>)}</div></section>

        <section className="final-cta"><div className="final-cta__ornament">E</div><span className="section-kicker section-kicker--light">La suite vous appartient</span><h2>Une nouvelle compétence<br /><em>peut tout changer.</em></h2><p>Parcourez les formations EduTrain et choisissez la prochaine étape de votre parcours.</p><Link className="button button--cream" to="/courses">Explorer le catalogue <ArrowRight size={17} /></Link></section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default LandingPage;
