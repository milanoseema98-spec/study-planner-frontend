import { useEffect, useState } from 'react';

type SubjectItem = {
  id: number;
  name: string;
};

type TaskItem = {
  id: number;
  title: string;
  dueDate: string | null;
  completed: boolean;
  priority?: string;
  subject: SubjectItem;
};

type SessionItem = {
  id: number;
  minutes: number;
  studyDate: string;
  subject: SubjectItem;
};

const API = '/api';

const pad = (n: number) => String(n).padStart(2, '0');

const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const formatTime = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

function Dashboard() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  useEffect(() => {
    const load = async () => {
      const headers = {
        Authorization: 'Bearer ' + localStorage.getItem('token'),
      };

      try {
        const subjectRes = await fetch(`${API}/subjects`, { headers });
        const taskRes = await fetch(`${API}/tasks`, { headers });
        const sessionRes = await fetch(`${API}/sessions`, { headers });

        if (subjectRes.ok) setSubjects(await subjectRes.json());
        if (taskRes.ok) setTasks(await taskRes.json());
        if (sessionRes.ok) setSessions(await sessionRes.json());
      } catch {
        // backend illana dashboard update aagadhu
      }
    };

    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  const today = toKey(new Date());
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pending = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);

  const overdue = tasks.filter(
    (t) => !t.completed && t.dueDate && t.dueDate < today
  );

  const upcoming = tasks
    .filter((t) => !t.completed && t.dueDate && t.dueDate >= today)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
    .slice(0, 5);

  const subjectStats = subjects.map((s) => {
    const minutes = sessions
      .filter((x) => x.subject.id === s.id)
      .reduce((sum, x) => sum + x.minutes, 0);
    const subjectTasks = tasks.filter((t) => t.subject.id === s.id);
    const subjectDone = subjectTasks.filter((t) => t.completed).length;
    return { id: s.id, name: s.name, minutes, tasks: subjectTasks.length, done: subjectDone };
  });

  const maxSubjectMinutes = Math.max(...subjectStats.map((s) => s.minutes), 1);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = toKey(d);
    const minutes = sessions
      .filter((s) => s.studyDate === key)
      .reduce((sum, s) => sum + s.minutes, 0);
    return {
      key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes,
    };
  });

  const maxDayMinutes = Math.max(...days.map((d) => d.minutes), 1);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dash = (percent / 100) * circumference;

  const statCards = [
    { icon: '📚', label: 'Subjects', value: String(subjects.length), color: 'blue' },
    { icon: '📝', label: 'Total Tasks', value: String(total), color: 'purple' },
    { icon: '✅', label: 'Completed', value: String(done), color: 'green' },
    { icon: '⏳', label: 'Pending', value: String(pending), color: 'orange' },
    { icon: '⏱️', label: 'Study Time', value: formatTime(totalMinutes), color: 'pink' },
  ];

  const badge = (priority?: string) => {
    const p = (priority || 'MEDIUM').toLowerCase();
    return <span className={`badge badge-${p}`}>{p}</span>;
  };

  return (
    <div>
      <h2>Dashboard</h2>

      <div className="stats-grid">
        {statCards.map((c) => (
          <div key={c.label} className={`stat-card stat-${c.color}`}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="chart-card ring-card">
          <h3>Overall Progress</h3>
          <div className="ring-wrap">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#22c55e"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
                transform="rotate(-90 70 70)"
              />
            </svg>
            <div className="ring-text">{percent}%</div>
          </div>
          <p className="ring-caption">
            {done} of {total} tasks completed
          </p>
        </div>

        <div className="chart-card">
          <h3>Last 7 Days (minutes)</h3>
          <div className="week-chart">
            {days.map((d) => (
              <div key={d.key} className="week-col">
                <div className="week-value">{d.minutes > 0 ? d.minutes : ''}</div>
                <div className="week-track">
                  <div
                    className="week-bar"
                    style={{ height: `${(d.minutes / maxDayMinutes) * 100}%` }}
                  />
                </div>
                <div className="week-label">{d.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-card">
        <h3>Subject-wise Study Time</h3>
        {subjectStats.length === 0 ? (
          <p>Add a subject to see progress.</p>
        ) : (
          subjectStats.map((s) => (
            <div key={s.id} className="bar-row">
              <div className="bar-head">
                <strong>{s.name}</strong>
                <span>
                  {formatTime(s.minutes)} | {s.done}/{s.tasks} tasks
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(s.minutes / maxSubjectMinutes) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="dash-grid">
        <div className="chart-card">
          <h3>⚠️ Overdue Tasks</h3>
          {overdue.length === 0 ? (
            <p>No overdue tasks. 👍</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {overdue.map((t) => (
                <li key={t.id} className="mini-item overdue-item">
                  <span>
                    <strong>{t.subject.name}</strong>: {t.title}
                  </span>
                  <span>
                    {badge(t.priority)} {t.dueDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="chart-card">
          <h3>📅 Upcoming Tasks</h3>
          {upcoming.length === 0 ? (
            <p>No upcoming tasks with a due date.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {upcoming.map((t) => (
                <li key={t.id} className="mini-item">
                  <span>
                    <strong>{t.subject.name}</strong>: {t.title}
                  </span>
                  <span>
                    {badge(t.priority)} {t.dueDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;