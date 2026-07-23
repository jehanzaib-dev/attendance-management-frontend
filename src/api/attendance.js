import { client } from './client';

export function fetchAttendances(params = {}) {
  return client.get('/attendances', { params }).then((res) => res.data);
}

export function markAttendance() {
  return client.post('/attendances/mark').then((res) => res.data);
}

export function createAttendance(payload) {
  return client.post('/attendances', payload).then((res) => res.data);
}

export function updateAttendance(id, payload) {
  return client.put(`/attendances/${id}`, payload).then((res) => res.data);
}

export function deleteAttendance(id) {
  return client.delete(`/attendances/${id}`).then((res) => res.data);
}
