import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import './App.css';
import './theme.css';
import Login from './Login';
import Dashboard from './Dashboard';
import Subjects from './Subjects';
import Tasks from './Tasks';
import StudySessions from './StudySessions';
import Exams from './Exams';
import AiPlanner from './AiPlanner';
import AiChat from './AiChat';
import Quiz from './Quiz';
import PageTheme from "./PageTheme";

function App() {
  const [loggedInName, setLoggedInName] = useState<string | null>(
    localStorage.getItem('token') ? localStorage.getItem('fullName') : null
  );
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('fullName');
    localStorage.removeItem('email');
    setLoggedInName(null);
  };

  return (
    <BrowserRouter>
      {loggedInName ? (
        <div className="app-layout">
          <nav className="navbar">
            <span className="brand">📚 Study Planner</span>

            <div className="nav-links">
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/subjects">Subjects</NavLink>
              <NavLink to="/tasks">Tasks</NavLink>
              <NavLink to="/sessions">Study Sessions</NavLink>
              <NavLink to="/exams">Exams</NavLink>
              <NavLink to="/ai-planner">AI Planner</NavLink>
              <NavLink to="/quiz">Quiz</NavLink>
            </div>

            <div className="nav-user">
              <button
                className="theme-toggle"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              <span>Hi, {loggedInName}</span>
              <button onClick={handleLogout}>Logout</button>
            </div>
          </nav>

          <main className="page">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/sessions" element={<StudySessions />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
              <Route path="/exams" element={<Exams />} />
              <Route path="/ai-planner" element={<AiPlanner />} />
              <Route path="/quiz" element={<Quiz />} />
            </Routes>
          </main>
          <AiChat />
          <PageTheme />
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<Login onLogin={setLoggedInName} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;