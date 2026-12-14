import { useEffect, useState } from 'react';
import './Exams.css';
import TodayPlan from './TodayPlan';

type Exam = { id: number; name: string; date: string; time?: string; progress?: number };

const examTime = (x: Exam) => new Date(`${x.date}T${x.time || '09:30'}:00`).getTime();

function Exams() {
  const key = `exams-${localStorage.getItem('email')}`;
  const [exams, setExams] = useState<Exam[]>(
    () => JSON.parse(localStorage.getItem(key) || '[]')
  );
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:30');
  const [tab, setTab] = useState<'upcoming' | 'done'>('upcoming');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const save = (list: Exam[]) => {
    setExams(list);
    localStorage.setItem(key, JSON.stringify(list));
  };

  const addExam = () => {
    if (!name.trim() || !date) return;
    save([...exams, { id: Date.now(), name: name.trim(), date, time, progress: 0 }]);
    setName('');
    setDate('');
  };

  const sorted = [...exams].sort((a, b) => examTime(a) - examTime(b));
  const upcoming = sorted.filter((x) => examTime(x) > now);
  const done = sorted.filter((x) => examTime(x) <= now);
  const next = upcoming[0];
    const avg = upcoming.length
    ? Math.round(upcoming.reduce((s, x) => s + (x.progress || 0), 0) / upcoming.length)
    : 0;

  return (
    <div className="exams">
      <h2>Exams</h2>

      <div className="exam-form">
        <input
          placeholder="Exam name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <button onClick={addExam}>Add Exam</button>
      </div>

      <div className="tabs">
        <button onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</button>
        <button onClick={() => setTab('done')}>Done ({done.length})</button>
      </div>

      {next && tab === 'upcoming' && <p>Next exam: {next.name}</p>}
      <p>Average progress: {avg}%</p>

      <ul>
        {(tab === 'upcoming' ? upcoming : done).map((x) => (
          <li key={x.id}>
            {x.name} - {x.date} {x.time}
          </li>
        ))}
      </ul>
      <TodayPlan />
    </div>
  );
}

export default Exams;