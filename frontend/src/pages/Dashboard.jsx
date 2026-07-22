import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/client.js';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  // Prove the protected /api/tasks pipeline works with the stored JWT
  useEffect(() => {
    api
      .get('/tasks')
      .then((res) => setTasks(res.data.tasks))
      .catch(() => setError('Could not load protected data.'));
  }, []);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <p>
        Welcome, <strong>{user?.name}</strong> ({user?.email})
      </p>
      <p>UID: {user?.id}</p>

      <h3>Protected data from /api/tasks</h3>
      {error && <p className="error">{error}</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            {t.title} — {t.done ? 'done' : 'pending'}
          </li>
        ))}
      </ul>

      <button onClick={handleLogout}>Log Out</button>
    </div>
  );
}
