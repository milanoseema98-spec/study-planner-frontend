import { useState } from 'react';
import { makePlan } from './planner';

type Exam = { name: string; date: string; progress?: number };

const fmt = (m: number) => {
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
};

export default function TodayPlan() {
  const key = `exams-${localStorage.getItem('email')}`;
  const [hours, setHours] = useState(3);

  const exams: Exam[] = JSON.parse(localStorage.getItem(key) || '[]');
  const plan = makePlan(
    exams.map((e) => ({ name: e.name, date: e.date, prep: e.progress || 0 })),
    hours * 60
  );

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 16, margin: '16px 0' }}>
      <h3>🤖 Smart Study Plan for Today</h3>

      <label>How many hours can you study today? </label>
      <input
        type="number"
        min={1}
        max={16}
        value={hours}
        onChange={(e) => setHours(Math.min(16, Math.max(1, Number(e.target.value) || 1)))}
        style={{ width: 70 }}
      />

      {plan.length === 0 ? (
        <p>No upcoming exams. Please add an exam first.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {plan.map((p) => (
            <li key={p.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
              <span>
                <strong>{p.name}</strong> ({p.days} days left)
              </span>
              <span>{fmt(p.minutes)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}