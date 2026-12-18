import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCourseDuration, formatFcfa } from "../../utils/courseDisplay";

function CourseCard({ course }) {
  const image = course.thumbnail_url || "/course-placeholder.svg";

  return (
    <article className="course-card">
      <Link to={`/courses/${course.slug}`} className="course-card__media" aria-label={`Voir ${course.title}`}>
        <img src={image} alt={`Illustration de la formation ${course.title}`} loading="lazy" />
        <span className="course-card__eyebrow">Formation</span>
        <span className="course-card__arrow"><ArrowUpRight size={19} /></span>
      </Link>
      <div className="course-card__body">
        <div className="course-card__meta"><span className="course-card__code">{course.code}</span><span><Clock3 size={14} /> {formatCourseDuration(course)}</span></div>
        <h3><Link to={`/courses/${course.slug}`}>{course.title}</Link></h3>
        <p>{course.short_description || course.description || "Consultez le programme et les informations de cette formation."}</p>
        <strong className="course-card__price">{formatFcfa(course.price)}</strong>
        <Link className="course-card__link" to={`/courses/${course.slug}`}>Découvrir le programme <ArrowUpRight size={16} /></Link>
      </div>
    </article>
  );
}

export default CourseCard;
