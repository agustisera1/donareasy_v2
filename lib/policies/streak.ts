const monthKey = (date: Date) => date.getFullYear() * 12 + date.getMonth();

// Meses calendario seguidos con alguna donación; el mes actual sin donar todavía no corta la racha.
export function monthlyStreak(dates: string[], now: Date): number {
  const months = new Set(dates.map((date) => monthKey(new Date(date))));
  let cursor = monthKey(now);
  if (!months.has(cursor)) cursor -= 1;
  let streak = 0;
  while (months.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}
