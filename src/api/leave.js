import { client } from './client';

export function fetchLeaves(params = {}) {
  return client.get('/leaves', { params }).then((res) => res.data);
}

export function submitLeave(payload) {
  return client.post('/leaves', payload).then((res) => res.data);
}

export function fetchLeaveSummary(params = {}) {
  return client.get('/leaves/summary', { params }).then((res) => res.data);
}

export function updateLeaveStatus(id, payload) {
  return client.put(`/leaves/${id}/status`, payload).then((res) => res.data);
}
