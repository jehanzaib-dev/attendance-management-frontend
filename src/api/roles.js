import { client } from './client';

export function fetchRoles() {
  return client.get('/roles').then((res) => res.data);
}

export function createRole(payload) {
  return client.post('/roles', payload).then((res) => res.data);
}

export function updateRole(roleId, payload) {
  return client.put(`/roles/${roleId}`, payload).then((res) => res.data);
}

export function deleteRole(roleId) {
  return client.delete(`/roles/${roleId}`).then((res) => res.data);
}

export function fetchPermissions() {
  return client.get('/permissions').then((res) => res.data);
}
