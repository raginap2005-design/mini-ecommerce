import { useAuth } from '../context/useAuth';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="page-container section-space">
      <div className="profile-card">
        <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
        <h2>{user.name}</h2><p>{user.email}</p>
        <span className="role-badge">{user.role}</span>
      </div>
    </div>
  );
}
