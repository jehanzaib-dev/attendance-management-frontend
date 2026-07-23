import { client } from './client';

export function login(payload) {
  return client.post('/login', payload).then((res) => res.data);
}

export function register(payload) {
  return client.post('/register', payload).then((res) => res.data);
}

export function me() {
  return client.get('/me').then((res) => res.data);
}

export function logout() {
  return client.post('/logout').then((res) => res.data);
}

export function updateProfilePicture(file) {
  const form = new FormData();
  form.append('profile_picture', file);
  return client
    .post('/profile-picture', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data);
}
