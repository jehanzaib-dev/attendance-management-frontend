import { client } from './client';

export function fetchGrades() {
  return client.get('/grades').then((res) => res.data);
}

export function createGrade(payload) {
  return client.post('/grades', payload).then((res) => res.data);
}

export function updateGrade(gradeId, payload) {
  return client.put(`/grades/${gradeId}`, payload).then((res) => res.data);
}

export function deleteGrade(gradeId) {
  return client.delete(`/grades/${gradeId}`).then((res) => res.data);
}
