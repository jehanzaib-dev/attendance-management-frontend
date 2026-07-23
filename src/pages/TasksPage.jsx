import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchTasks } from '../api/tasks';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import styles from './TasksPage.module.css';

export function TasksPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(targetPage) {
    setLoading(true);
    try {
      // This page is "tasks assigned to me" — always scope to the signed-in
      // user. Without this, anyone holding assign_tasks/review_tasks (e.g.
      // teacher, admin) would see every user's tasks here instead of just
      // their own.
      const res = await fetchTasks({ page: targetPage, assigned_to: user.id });
      setTasks(res.data);
      setMeta(res.meta);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <p className="page-subtitle">Tasks assigned to you by an admin.</p>
      </div>

      {loading ? (
        <Spinner centered />
      ) : tasks.length === 0 ? (
        <EmptyState icon="✅" title="No tasks assigned" description="Check back later." />
      ) : (
        <>
          <div className={styles.list}>
            {tasks.map((task) => (
              <Card
                key={task.id}
                className={styles.taskRow}
                onClick={() => navigate(`/tasks/${task.id}`)}
              >
                <div>
                  <div className={styles.taskTitle}>{task.title}</div>
                  <div className={styles.taskMeta}>Due {task.due_date}</div>
                </div>
                <Badge status={task.status} />
              </Card>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
