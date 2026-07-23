import styles from './Avatar.module.css';

export function Avatar({ name, src, size = 40 }) {
  const initials = (name || '?')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (src) {
    return (
      <img
        className={styles.avatar}
        style={{ '--size': `${size}px` }}
        src={src}
        alt={name}
      />
    );
  }

  return (
    <div className={styles.avatar} style={{ '--size': `${size}px` }}>
      {initials}
    </div>
  );
}
