import { client } from './client';

export function fetchTasks(params = {}) {
  return client.get('/tasks', { params }).then((res) => res.data);
}

export function fetchTask(id) {
  return client.get(`/tasks/${id}`).then((res) => res.data);
}

export function submitTaskResponse(id, responseText) {
  return client
    .post(`/tasks/${id}/submit`, { response_text: responseText })
    .then((res) => res.data);
}

export function createTask(payload) {
  return client.post('/tasks', payload).then((res) => res.data);
}

export function updateTask(id, payload) {
  return client.put(`/tasks/${id}`, payload).then((res) => res.data);
}

export function deleteTask(id) {
  return client.delete(`/tasks/${id}`).then((res) => res.data);
}

export function reviewTask(id, payload) {
  return client.put(`/tasks/${id}/review`, payload).then((res) => res.data);
}
