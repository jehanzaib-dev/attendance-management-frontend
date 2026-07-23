import styles from './Badge.module.css';

const STATUS_TONE = {
  present: 'success',
  approved: 'success',
  completed: 'success',
  absent: 'danger',
  rejected: 'danger',
  leave: 'info',
  pending: 'warning',
  submitted: 'info',
};

export function Badge({ tone, status, children }) {
  const resolvedTone = tone || STATUS_TONE[String(status).toLowerCase()] || 'neutral';
  return <span className={`${styles.badge} ${styles[resolvedTone]}`}>{children || status}</span>;
}
