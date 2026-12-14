import { useEffect, useState } from 'react';

type SubjectItem = {
  id: number;
  name: string;
  description: string | null;
};

type TaskItem = {
  id: number;
  completed: boolean;
  subject: { id: number };
};

type SessionItem = {
  id: number;
  minutes: number;
  subject: { id: number };
};

const API = '/api';

const formatTime = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

function Subjects() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + localStorage.getItem('token'),
  });

  const loadAll = async () => {
    try {
      const subjectRes = await fetch(`${API}/subjects`, { headers: authHeaders() });
      const taskRes = await fetch(`${API}/tasks`, { headers: authHeaders() });
      const sessionRes = await fetch(`${API}/sessions`, { headers: authHeaders() });

      if (subjectRes.ok) {
        setSubjects(await subjectRes.json());
        setMessage('');
      } else {
        setMessage('Could not load subjects. Please logout and login again.');
      }
      if (taskRes.ok) setTasks(await taskRes.json());
      if (sessionRes.ok) setSessions(await sessionRes.json());
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setEditingId(null);
  };

  const handleSubmit = async () => {
    const url = editingId ? `${API}/subjects/${editingId}` : `${API}/subjects`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify({ name, description }),
      });

      if (res.ok) {
        resetForm();
        loadAll();
      } else {
        setMessage('Could not save the subject.');
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  const handleEdit = (subject: SubjectItem) => {
    setEditingId(subject.id);
    setName(subject.name);
    setDescription(subject.description ?? '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (subject: SubjectItem) => {
    if (
      !window.confirm(
        `Delete "${subject.name}"? Its tasks and study sessions will also be deleted.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`${API}/subjects/${subject.id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });

      if (res.ok) {
        if (editingId === subject.id) resetForm();
        loadAll();
      } else {
        setMessage('Could not delete the subject.');
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  return (
    <div>
      <h2>My Subjects</h2>

      <form
        className="task-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <h3>{editingId ? 'Edit Subject' : 'Add New Subject'}</h3>

        <div className="form-grid">
          <div>
            <label>Subject Name</label>
            <input
              type="text"
              placeholder="Ex: Java, DBMS, Maths"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Description</label>
            <input
              type="text"
              placeholder="Short note (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <button type="submit">{editingId ? 'Update Subject' : 'Add Subject'}</button>{' '}
        {editingId && (
          <button type="button" className="btn-grey" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {message && <p style={{ color: 'red' }}>{message}</p>}

      {subjects.length === 0 ? (
        <p>No subjects yet. Add your first subject!</p>
      ) : (
        <div className="subject-grid">
          {subjects.map((s) => {
            const subjectTasks = tasks.filter((t) => t.subject.id === s.id);
            const doneTasks = subjectTasks.filter((t) => t.completed).length;
            const percent =
              subjectTasks.length === 0
                ? 0
                : Math.round((doneTasks / subjectTasks.length) * 100);
            const minutes = sessions
              .filter((x) => x.subject.id === s.id)
              .reduce((sum, x) => sum + x.minutes, 0);

            return (
              <div key={s.id} className={`subject-card subj-c${s.id % 6}`}>
                <div className="subject-top">
                  <div className="subject-avatar">{s.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="subject-name">{s.name}</div>
                    <div className="subject-desc">
                      {s.description || 'No description'}
                    </div>
                  </div>
                </div>

                <div className="subject-stats">
                  <div>
                    <strong>
                      {doneTasks}/{subjectTasks.length}
                    </strong>
                    <span>Tasks done</span>
                  </div>
                  <div>
                    <strong>{formatTime(minutes)}</strong>
                    <span>Study time</span>
                  </div>
                </div>

                <div className="subject-progress">
                  <div className="subject-progress-fill" style={{ width: `${percent}%` }} />
                </div>
                <div className="subject-percent">{percent}% complete</div>

                <div className="subject-actions">
                  <button className="btn-small" onClick={() => handleEdit(s)}>
                    Edit
                  </button>{' '}
                  <button className="btn-small btn-red" onClick={() => handleDelete(s)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Subjects;