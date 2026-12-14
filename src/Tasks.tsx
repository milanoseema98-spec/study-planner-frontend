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

const TASKS_API = '/api/tasks';
const SUBJECTS_API = '/api/subjects';

function Tasks() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + localStorage.getItem('token'),
  });

  const loadSubjects = async () => {
    try {
      const res = await fetch(SUBJECTS_API, { headers: authHeaders() });
      if (res.ok) {
        setSubjects(await res.json());
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  const loadTasks = async () => {
    try {
      const res = await fetch(TASKS_API, { headers: authHeaders() });
      if (res.ok) {
        setTasks(await res.json());
        setMessage('');
      } else {
        setMessage('Could not load tasks. Please logout and login again.');
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  useEffect(() => {
    loadSubjects();
    loadTasks();
  }, []);

  const resetForm = () => {
    setTitle('');
    setDueDate('');
    setPriority('MEDIUM');
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!subjectId) {
      setMessage('Please select a subject. Add a subject first if the list is empty.');
      return;
    }

    const url = editingId ? `${TASKS_API}/${editingId}` : TASKS_API;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify({
          title,
          dueDate: dueDate || null,
          subjectId: Number(subjectId),
          priority,
        }),
      });

      if (res.ok) {
        resetForm();
        setMessage('');
        loadTasks();
      } else {
        setMessage('Could not save the task.');
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  const handleEdit = (t: TaskItem) => {
    setEditingId(t.id);
    setTitle(t.title);
    setDueDate(t.dueDate ?? '');
    setSubjectId(String(t.subject.id));
    setPriority((t.priority || 'MEDIUM').toUpperCase());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = async (id: number) => {
    try {
      const res = await fetch(`${TASKS_API}/${id}/toggle`, {
        method: 'PUT',
        headers: authHeaders(),
      });
      if (res.ok) {
        loadTasks();
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      const res = await fetch(`${TASKS_API}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        if (editingId === id) resetForm();
        loadTasks();
      }
    } catch {
      setMessage('Cannot connect to server. Is the backend running?');
    }
  };

  const doneCount = tasks.filter((t) => t.completed).length;
  const percent = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  const visibleTasks = tasks.filter((t) => {
    const p = (t.priority || 'MEDIUM').toUpperCase();
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchSubject = filterSubject === 'ALL' || String(t.subject.id) === filterSubject;
    const matchStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'DONE' && t.completed) ||
      (filterStatus === 'PENDING' && !t.completed);
    const matchPriority = filterPriority === 'ALL' || p === filterPriority;
    return matchSearch && matchSubject && matchStatus && matchPriority;
  });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <h2>My Tasks</h2>

      <div className="progress-box">
        <div className="progress-head">
          <span>Progress: {doneCount} / {tasks.length} tasks completed</span>
          <strong>{percent}%</strong>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <form
        className="task-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <h3>{editingId ? 'Edit Task' : 'Add New Task'}</h3>

        <div className="form-grid">
          <div>
            <label>Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              onFocus={loadSubjects}
              required
            >
              <option value="">Select subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div>
            <label>Task</label>
            <input
              type="text"
              placeholder="Ex: Finish Spring Boot notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <button type="submit">{editingId ? 'Update Task' : 'Add Task'}</button>{' '}
        {editingId && (
          <button type="button" className="btn-grey" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      {message && <p style={{ color: 'red' }}>{message}</p>}

      <div className="filter-bar">
        <input
          type="text"
          placeholder="🔍 Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
          <option value="ALL">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="ALL">All status</option>
          <option value="PENDING">Pending</option>
          <option value="DONE">Completed</option>
        </select>

        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="ALL">All priority</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <p>No tasks yet. Add your first task!</p>
      ) : visibleTasks.length === 0 ? (
        <p>No tasks match your search or filters.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {visibleTasks.map((t) => {
            const p = (t.priority || 'MEDIUM').toLowerCase();
            const isOverdue = !t.completed && t.dueDate !== null && t.dueDate < today;

            return (
              <li key={t.id} className={`task-item ${t.completed ? 'task-done' : ''}`}>
                <div className="task-main">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => handleToggle(t.id)}
                  />
                  <div>
                    <div className={t.completed ? 'task-title struck' : 'task-title'}>
                      {t.title}
                    </div>
                    <div className="task-meta">
                      <span className="subject-chip">{t.subject.name}</span>
                      <span className={`badge badge-${p}`}>{p}</span>
                      {t.dueDate && (
                        <span className={isOverdue ? 'due overdue' : 'due'}>
                          📅 {t.dueDate}
                          {isOverdue ? ' (overdue)' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="task-actions">
                  <button className="btn-small" onClick={() => handleEdit(t)}>
                    Edit
                  </button>{' '}
                  <button className="btn-small btn-red" onClick={() => handleDelete(t.id)}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default Tasks;