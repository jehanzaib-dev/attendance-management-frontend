import { client } from './client';

export function fetchStudentReport(params = {}) {
  return client.get('/reports/student', { params }).then((res) => res.data);
}

export function fetchAdminDashboard(params = {}) {
  return client.get('/reports/admin-dashboard', { params }).then((res) => res.data);
}
