import { useState } from 'react';

type LoginProps = {
  onLogin: (name: string) => void;
};

function Login({ onLogin }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const showMessage = (text: string, error: boolean) => {
    setMessage(text);
    setIsError(error);
  };

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      showMessage('Password and Confirm Password do not match', true);
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters', true);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        showMessage(data.message + '. Please login now.', false);
        setFullName('');
        setPassword('');
        setConfirmPassword('');
        setIsRegister(false);
      } else {
        showMessage(data.message || 'Registration failed', true);
      }
    } catch {
      showMessage('Cannot connect to server. Is the backend running?', true);
    }
  };

  const handleLogin = async () => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('fullName', data.fullName);
        localStorage.setItem('email', data.email);
        onLogin(data.fullName);
      } else {
        showMessage(data.message || 'Login failed', true);
      }
    } catch {
      showMessage('Cannot connect to server. Is the backend running?', true);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">

        <h1>Student Study Planner</h1>

        <p>
          {isRegister
            ? 'Create your student account'
            : 'Welcome! Plan your studies smartly.'}
        </p>

        <form onSubmit={(e) => {
          e.preventDefault();
          if (isRegister) {
            handleRegister();
          } else {
            handleLogin();
          }
        }}>

          {isRegister && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {isRegister && (
            <>
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit">
            {isRegister ? 'Register' : 'Login'}
          </button>

        </form>

        {message && (
          <p style={{ color: isError ? 'red' : 'green' }}>
            {message}
          </p>
        )}

        <p
          className="register"
          onClick={() => {
            setIsRegister(!isRegister);
            setMessage('');
          }}
        >
          {isRegister
            ? 'Already have an account? Login'
            : "Don't have an account? Register here"}
        </p>

      </div>
    </div>
  );
}

export default Login;