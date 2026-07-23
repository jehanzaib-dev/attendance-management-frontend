import styles from './Spinner.module.css';

export function Spinner({ centered }) {
  const spinner = <div className={styles.spinner} />;
  return centered ? <div className={styles.center}>{spinner}</div> : spinner;
}
