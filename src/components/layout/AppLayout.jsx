import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import styles from './AppLayout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/attendance', label: 'Attendance', icon: '🗓️' },
  { to: '/leave', label: 'Leave', icon: '📝' },
  { to: '/tasks', label: 'Tasks', icon: '✅' },
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin/reports', label: 'Reports', icon: '📊', permission: 'view_reports' },
  { to: '/admin/attendance', label: 'Attendance', icon: '🗂️', permission: 'manage_attendance' },
  { to: '/admin/leave', label: 'Leave requests', icon: '📥', permission: 'approve_leave' },
  { to: '/admin/tasks', label: 'Tasks', icon: '📋', permission: 'assign_tasks' },
  { to: '/admin/grades', label: 'Grades', icon: '🎓', permission: 'manage_grades' },
  { to: '/admin/users', label: 'Users', icon: '👥', permission: 'manage_users' },
  { to: '/admin/roles', label: 'Roles & Permissions', icon: '🔐', permission: 'manage_users' },
];

export function AppLayout() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();

  const visibleAdminItems = ADMIN_NAV_ITEMS.filter((item) => hasPermission(item.permission));

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>A</div>
          <span className={styles.brandName}>Attendance</span>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {visibleAdminItems.length > 0 && (
            <>
              <div className={styles.navSection}>Administration</div>
              {visibleAdminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                  }
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className={styles.sidebarFooter}>
          <NavLink
            to="/profile"
            className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
          >
            <span className={styles.navIcon}>👤</span>
            Profile
          </NavLink>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.userMenu} onClick={() => navigate('/profile')}>
            <div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userRole}>{user?.role}</div>
            </div>
            <Avatar name={user?.name} src={user?.profile_picture_url} />
          </div>
          <button className={styles.iconButton} onClick={handleLogout} title="Log out">
            🚪
          </button>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
