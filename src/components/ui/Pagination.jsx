import { Button } from './Button';
import styles from './Pagination.module.css';

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  return (
    <div className={styles.wrap}>
      <Button
        variant="secondary"
        size="sm"
        disabled={meta.current_page <= 1}
        onClick={() => onPageChange(meta.current_page - 1)}
      >
        ← Prev
      </Button>
      <span className={styles.text}>
        Page {meta.current_page} of {meta.last_page} · {meta.total} total
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={meta.current_page >= meta.last_page}
        onClick={() => onPageChange(meta.current_page + 1)}
      >
        Next →
      </Button>
    </div>
  );
}
