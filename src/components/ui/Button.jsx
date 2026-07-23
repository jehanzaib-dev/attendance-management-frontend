import styles from './Button.module.css';

export function Button({
  variant = 'primary',
  size,
  full,
  loading,
  children,
  className = '',
  disabled,
  ...rest
}) {
  const classes = [styles.btn, styles[variant], size ? styles[size] : '', full ? styles.full : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} disabled={disabled || loading} {...rest}>
      {loading ? 'Please wait…' : children}
    </button>
  );
}
