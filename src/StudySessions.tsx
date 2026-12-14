import { useEffect, useRef, useState } from 'react';
import WeeklyChart from './WeeklyChart';


type SubjectItem = {
  id: number;
  name: string;
};

type SessionItem = {
  id: number;
  minutes: number;
  studyDate: string;
  subject: SubjectItem;
};

const API = '/api';

const pad = (n: number) => String(n).padStart(2, '0');

const formatClock = (total: number) =>
  `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;

const formatTime = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const beep = () => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 600);
  } catch {
    // sound work aagala na parava illa
  }
};

function StudySessions() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endTimeRef = useRef(0);

  const [manualMinutes, setManualMinutes] = useState('');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + localStorage.getItem('token'),
  });

  const showMessage = (text: string, error: boolean) => {
    setMessage(text);
    setIsError(error);
  };

  const loadSubjects = async () => {
    try {
      const res = await fetch(`${API}/subjects`, { headers: authHeaders() });
      if (res.ok) setSubjects(await res.json());
    } catch {
      showMessage('Cannot connect to server. Is the backend running?', true);
    }
  };

  const loadSessions = async () => {
    try {
      const res = await fetch(`${API}/sessions`, { headers: authHeaders() });
      if (res.ok) setSessions(await res.json());
    } catch {
      showMessage('Cannot connect to server. Is the backend running?', true);
    }
  };

  useEffect(() => {
    loadSubjects();
    loadSessions();
  }, []);

  const saveSession = async (minutes: number) => {
    if (!subjectId || minutes < 1) return false;

    try {
      const res = await fetch(`${API}/sessions`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ subjectId: Number(subjectId), minutes }),
      });

      if (res.ok) {
        await loadSessions();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Timer tick
  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
    }, 250);

    return () => clearInterval(id);
  }, [running]);

  const handleComplete = async () => {
    setRunning(false);
    beep();

    if (mode === 'focus') {
      const ok = await saveSession(focusMinutes);
      showMessage(
        ok
          ? `Great job! ${focusMinutes} min session saved. Take a break.`
          : 'Session finished but could not be saved.',
        !ok
      );
      setMode('break');
      setSecondsLeft(breakMinutes * 60);
    } else {
      showMessage('Break is over. Ready for the next focus session!', false);
      setMode('focus');
      setSecondsLeft(focusMinutes * 60);
    }
  };

  // Timer 0 aana aprom
  useEffect(() => {
    if (running && secondsLeft === 0) {
      handleComplete();
    }
  }, [secondsLeft, running]);

  // Browser tab-la timer theriya
  useEffect(() => {
    document.title = running
      ? `${formatClock(secondsLeft)} - ${mode === 'focus' ? 'Focus' : 'Break'}`
      : 'Study Planner';
    return () => {
      document.title = 'Study Planner';
    };
  }, [running, secondsLeft, mode]);

  const handleStart = () => {
    if (mode === 'focus' && !subjectId) {
      showMessage('Please select a subject before starting the timer.', true);
      return;
    }
    setMessage('');
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
  };

  const handlePause = () => {
    setRunning(false);
  };

  const handleReset = () => {
    setRunning(false);
    setMode('focus');
    setSecondsLeft(focusMinutes * 60);
  };

  const handleFinishEarly = async () => {
    setRunning(false);
    const elapsed = focusMinutes * 60 - secondsLeft;
    const minutes = Math.floor(elapsed / 60);

    if (minutes >= 1) {
      const ok = await saveSession(minutes);
      showMessage(
        ok ? `Saved ${minutes} min session.` : 'Could not save the session.',
        !ok
      );
    } else {
      showMessage('Study for at least 1 minute to save a session.', true);
    }

    setMode('focus');
    setSecondsLeft(focusMinutes * 60);
  };

  const applyPreset = (focus: number, rest: number) => {
    setFocusMinutes(focus);
    setBreakMinutes(rest);
    setMode('focus');
    setSecondsLeft(focus * 60);
  };

  const changeFocus = (value: string) => {
    const v = Math.min(180, Math.max(1, Number(value) || 1));
    setFocusMinutes(v);
    if (!running && mode === 'focus') setSecondsLeft(v * 60);
  };

  const changeBreak = (value: string) => {
    const v = Math.min(60, Math.max(1, Number(value) || 1));
    setBreakMinutes(v);
    if (!running && mode === 'break') setSecondsLeft(v * 60);
  };

  const handleManualAdd = async () => {
    const minutes = Number(manualMinutes);

    if (!subjectId || !minutes || minutes < 1) {
      showMessage('Please select a subject and enter the minutes.', true);
      return;
    }

    const ok = await saveSession(minutes);
    if (ok) {
      setManualMinutes('');
      showMessage('Session added.', false);
    } else {
      showMessage('Could not add the session.', true);
    }
  };

  const totalSeconds = (mode === 'focus' ? focusMinutes : breakMinutes) * 60;
  const progress = 1 - secondsLeft / totalSeconds;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const hasStarted = mode === 'focus' && secondsLeft < totalSeconds;

  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const todayMinutes = sessions
    .filter((s) => s.studyDate === todayKey())
    .reduce((sum, s) => sum + s.minutes, 0);
    return (
    <div>
      <h2>Study Timer</h2>

      <div className={`timer-card ${mode === 'break' ? 'timer-break' : ''}`}>
        <div className="timer-mode">
          {mode === 'focus' ? '🎯 Focus Time' : '☕ Break Time'}
        </div>

        <div className="timer-ring-wrap">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <circle cx="110" cy="110" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="14" />
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              className="timer-ring-progress"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${progress * circumference} ${circumference}`}
              transform="rotate(-90 110 110)"
            />
          </svg>
          <div className="timer-clock">{formatClock(secondsLeft)}</div>
        </div>

        <div className="timer-subject">
          <label>Subject</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            onFocus={loadSubjects}
          >
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="timer-controls">
          {!running ? (
            <button className="btn-green" onClick={handleStart}>
              ▶ Start
            </button>
          ) : (
            <button className="btn-orange" onClick={handlePause}>
              ⏸ Pause
            </button>
          )}
          <button className="btn-grey" onClick={handleReset}>
            ↺ Reset
          </button>
          {hasStarted && (
            <button onClick={handleFinishEarly}>💾 Finish and Save</button>
          )}
        </div>

        <div className="timer-settings">
          <div>
            <label>Focus (min)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={focusMinutes}
              disabled={running}
              onChange={(e) => changeFocus(e.target.value)}
            />
          </div>
          <div>
            <label>Break (min)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={breakMinutes}
              disabled={running}
              onChange={(e) => changeBreak(e.target.value)}
            />
          </div>
        </div>

        <div className="preset-row">
          <button className="btn-small" disabled={running} onClick={() => applyPreset(25, 5)}>
            25 / 5
          </button>{' '}
          <button className="btn-small" disabled={running} onClick={() => applyPreset(50, 10)}>
            50 / 10
          </button>{' '}
          <button className="btn-small" disabled={running} onClick={() => applyPreset(15, 3)}>
            15 / 3
          </button>
        </div>
      </div>

      {message && (
        <p style={{ color: isError ? 'red' : 'green', fontWeight: 600 }}>{message}</p>
      )}

      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{formatTime(todayMinutes)}</div>
          <div className="stat-label">Studied Today</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">⏱️</div>
          <div className="stat-value">{formatTime(totalMinutes)}</div>
          <div className="stat-label">Total Study Time</div>
        </div>
      </div>

      <form
        className="task-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleManualAdd();
        }}
      >
        <h3>Add Session Manually</h3>
        <div className="form-grid">
          <div>
            <label>Minutes studied</label>
            <input
              type="number"
              min={1}
              placeholder="Ex: 45"
              value={manualMinutes}
              onChange={(e) => setManualMinutes(e.target.value)}
            />
          </div>
        </div>
        <p style={{ margin: '8px 0', fontSize: 13, color: '#64748b' }}>
          The subject is taken from the dropdown above.
        </p>
        <button type="submit">Add Session</button>
      </form>
      <WeeklyChart sessions={sessions} />
      <h3>Recent Sessions</h3>
      {sessions.length === 0 ? (
        <p>No sessions yet. Start the timer to add your first one!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {sessions.slice(0, 10).map((s) => (
            <li key={s.id} className="mini-item">
              <span>
                <strong>{s.subject.name}</strong>
              </span>
              <span>
                {s.minutes} min | {s.studyDate}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudySessions;