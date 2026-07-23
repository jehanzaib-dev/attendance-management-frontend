import { client } from './client';

export function fetchUsers(params = {}) {
  return client.get('/users', { params }).then((res) => res.data);
}

export function updateUserRole(userId, role) {
  return client.put(`/users/${userId}/role`, { role }).then((res) => res.data);
}
