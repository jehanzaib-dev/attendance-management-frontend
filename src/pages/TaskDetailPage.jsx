import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { fetchTask, reviewTask, submitTaskResponse } from '../api/tasks';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import styles from './TaskDetailPage.module.css';

export function TaskDetailPage() {
  const { id } = useParams();
  const { user, hasPermission } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responseText, setResponseText] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [decision, setDecision] = useState('approved');
  const [comment, setComment] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState('');

  async function load() {
    setLoading(true);
    const res = await fetchTask(id);
    setTask(res.task);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitTaskResponse(id, responseText);
      setTask(res.task);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(event) {
    event.preventDefault();
    setReviewError('');
    setReviewing(true);
    try {
      const res = await reviewTask(id, { status: decision, admin_comment: comment });
      setTask(res.task);
    } catch (err) {
      setReviewError(extractErrorMessage(err));
    } finally {
      setReviewing(false);
    }
  }

  if (loading) return <Spinner centered />;
  if (!task) return null;

  const isOwnTask = task.assigned_to === user?.id;
  const canSubmit = isOwnTask && task.status === 'pending';
  const canReview = hasPermission('review_tasks') && task.status === 'submitted';

  return (
    <div className="page-container">
      <Link to={canReview || !isOwnTask ? '/admin/tasks' : '/tasks'} className={styles.backLink}>
        ← Back to tasks
      </Link>

      <Card>
        <div className={styles.header}>
          <h1 className="page-title">{task.title}</h1>
          <Badge status={task.status} />
        </div>
        <div className={styles.meta}>
          <span>Due {task.due_date}</span>
          <span>Assigned by {task.assigned_by_name}</span>
          {!isOwnTask && <span>Assigned to {task.assigned_to_name}</span>}
        </div>

        <div
          className={styles.description}
          dangerouslySetInnerHTML={{ __html: task.description }}
        />

        {task.response_text && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>{isOwnTask ? 'Your response' : "Student's response"}</div>
            <div className={styles.responseText}>{task.response_text}</div>
          </div>
        )}

        {task.admin_comment && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Admin feedback</div>
            <div className={styles.responseText}>{task.admin_comment}</div>
          </div>
        )}

        {canSubmit && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Submit your response</div>
            {error && <Alert type="error">{error}</Alert>}
            <form onSubmit={handleSubmit} className="stack gap-3">
              <Input
                id="response_text"
                textarea
                rows={5}
                placeholder="Describe what you did to complete this task…"
                required
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
              />
              <Button type="submit" loading={submitting}>
                Submit response
              </Button>
            </form>
          </div>
        )}

        {canReview && (
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Review submission</div>
            {reviewError && <Alert type="error">{reviewError}</Alert>}
            <form onSubmit={handleReview} className="stack gap-3">
              <Select
                id="decision"
                label="Decision"
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </Select>
              <Input
                id="comment"
                label="Feedback (optional)"
                textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button type="submit" loading={reviewing}>
                Save decision
              </Button>
            </form>
          </div>
        )}
      </Card>
    </div>
  );
}
