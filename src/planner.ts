export type PlanExam = { name: string; date: string; prep: number }; // prep: 0-100

export function makePlan(exams: PlanExam[], totalMinutes: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const scored = exams
    .map(e => {
      const days = Math.round(
        (new Date(e.date + 'T00:00').getTime() - today.getTime()) / 86400000
      ); 
      // exam pakkathula + preparation kammi = adhiga score
      return { name: e.name, days, score: (101 - e.prep) / (days + 1) };
    })
    .filter(e => e.days >= 0);

  const sum = scored.reduce((s, e) => s + e.score, 0);

  return scored
    .sort((a, b) => b.score - a.score)
    .map(e => ({
      name: e.name,
      days: e.days,
      minutes: Math.round((e.score / sum) * totalMinutes),
    }));
}