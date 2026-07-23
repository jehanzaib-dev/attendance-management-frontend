import styles from './Input.module.css';

export function Input({ label, error, id, textarea, className = '', ...rest }) {
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <Tag
        id={id}
        className={`${styles.input} ${error ? styles.invalid : ''}`}
        {...rest}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
