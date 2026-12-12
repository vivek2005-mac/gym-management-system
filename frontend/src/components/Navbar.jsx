import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="brand">
        <span>⚡</span> GymPro <span>Manager</span>
      </div>
      <div className="nav-right">
        <span style={{ fontWeight: 500 }}>{user.name}</span>
        <span className="role-badge">{user.role}</span>
        <button className="btn-secondary btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
