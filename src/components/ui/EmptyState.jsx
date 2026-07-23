import styles from './EmptyState.module.css';

export function EmptyState({ icon = '📭', title, description }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>{icon}</div>
      {title && <div className={styles.title}>{title}</div>}
      {description && <div>{description}</div>}
    </div>
  );
}
