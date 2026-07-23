import styles from './Input.module.css';

export function Select({ label, error, id, children, className = '', ...rest }) {
  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <select id={id} className={`${styles.input} ${error ? styles.invalid : ''}`} {...rest}>
        {children}
      </select>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
