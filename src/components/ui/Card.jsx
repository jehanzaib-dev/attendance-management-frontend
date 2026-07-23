import styles from './Card.module.css';

export function Card({ title, subtitle, children, className = '', ...rest }) {
  return (
    <div className={`${styles.card} ${className}`} {...rest}>
      {title && <div className={styles.title}>{title}</div>}
      {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      {children}
    </div>
  );
}
