import styles from './StatsRow.module.css';

export function StatsRow({ stats }) {
  return (
    <div className={styles.statsRow}>
      {stats.map((stat) => (
        <div className={styles.stat} key={stat.label}>
          <div className={styles.statValue}>{stat.value}</div>
          <div className={styles.statLabel}>{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
