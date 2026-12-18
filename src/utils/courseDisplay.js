export function formatCourseDuration(course) {
  const months = Number(course.duration_months);
  if (Number.isInteger(months) && months > 0) {
    if (months % 12 === 0) {
      const years = months / 12;
      return `${years} ${years === 1 ? "an" : "ans"}`;
    }
    return `${months} ${months === 1 ? "mois" : "mois"}`;
  }
  const hours = Number(course.duration_hours);
  return hours > 0 ? `${hours} h` : "Durée à préciser";
}

export function formatFcfa(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Prix à préciser";
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount)} FCFA`;
}
