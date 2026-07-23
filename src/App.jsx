import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import { RequirePermission } from './components/RequirePermission';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AttendancePage } from './pages/AttendancePage';
import { DashboardPage } from './pages/DashboardPage';
import { LeavePage } from './pages/LeavePage';
import { ProfilePage } from './pages/ProfilePage';
import { TaskDetailPage } from './pages/TaskDetailPage';
import { TasksPage } from './pages/TasksPage';
import { AdminAttendancePage } from './pages/admin/AdminAttendancePage';
import { AdminLeavePage } from './pages/admin/AdminLeavePage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminTasksPage } from './pages/admin/AdminTasksPage';
import { GradesPage } from './pages/admin/GradesPage';
import { RolesPage } from './pages/admin/RolesPage';
import { UsersPage } from './pages/admin/UsersPage';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/leave" element={<LeavePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route element={<RequirePermission permission="view_reports" />}>
            <Route path="/admin/reports" element={<AdminReportsPage />} />
          </Route>
          <Route element={<RequirePermission permission="manage_attendance" />}>
            <Route path="/admin/attendance" element={<AdminAttendancePage />} />
          </Route>
          <Route element={<RequirePermission permission="approve_leave" />}>
            <Route path="/admin/leave" element={<AdminLeavePage />} />
          </Route>
          <Route element={<RequirePermission permission="assign_tasks" />}>
            <Route path="/admin/tasks" element={<AdminTasksPage />} />
          </Route>
          <Route element={<RequirePermission permission="manage_grades" />}>
            <Route path="/admin/grades" element={<GradesPage />} />
          </Route>
          <Route element={<RequirePermission permission="manage_users" />}>
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/roles" element={<RolesPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
