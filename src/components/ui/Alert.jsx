import styles from './Alert.module.css';

export function Alert({ type = 'info', children }) {
  if (!children) return null;
  return <div className={`${styles.alert} ${styles[type]}`}>{children}</div>;
}
