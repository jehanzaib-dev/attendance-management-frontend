import { useRef, useState } from 'react';
import { updateProfilePicture } from '../api/auth';
import { extractErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { useAuth } from '../context/AuthContext';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setSuccess('');
    setUploading(true);
    try {
      await updateProfilePicture(file);
      await refreshUser();
      setSuccess('Profile picture updated.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account details and profile picture.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <Card>
        <div className={styles.layout}>
          <div className={styles.avatarWrap}>
            <Avatar name={user?.name} src={user?.profile_picture_url} size={84} />
            <label className={styles.uploadLabel} htmlFor="profile-picture-input">
              {uploading ? '…' : '✎'}
            </label>
            <input
              id="profile-picture-input"
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className={styles.hiddenInput}
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>
          <div>
            <div className={styles.name}>{user?.name}</div>
            <div className={styles.email}>{user?.email}</div>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <div className={styles.infoLabel}>Role</div>
            <div className={styles.infoValue}>{user?.role}</div>
          </div>
          <div className={styles.infoItem}>
            <div className={styles.infoLabel}>Permissions</div>
            <div className={styles.infoValue} style={{ textTransform: 'none' }}>
              {user?.permissions?.join(', ') || '—'}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
