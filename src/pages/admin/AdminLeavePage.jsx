import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../../api/client';
import { fetchLeaves, updateLeaveStatus } from '../../api/leave';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

export function AdminLeavePage() {
  const [leaves, setLeaves] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviewing, setReviewing] = useState(null);
  const [decision, setDecision] = useState('approved');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function load(targetPage) {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage };
      if (statusFilter) params.status = statusFilter;
      const res = await fetchLeaves(params);
      setLeaves(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusFilter]);

  function openReview(leave) {
    setReviewing(leave);
    setDecision('approved');
    setComment('');
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await updateLeaveStatus(reviewing.id, { status: decision, admin_comment: comment });
      setReviewing(null);
      load(page);
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Leave requests</h1>
        <p className="page-subtitle">Review and approve or reject student leave requests.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className={styles.filterRow}>
        <Select
          label="Status"
          className={styles.filterField}
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {loading ? (
        <Spinner centered />
      ) : leaves.length === 0 ? (
        <EmptyState icon="📥" title="No leave requests found" />
      ) : (
        <>
          <Table columns={['Student', 'Dates', 'Reason', 'Status', 'Comment', 'Actions']}>
            {leaves.map((leave) => (
              <tr key={leave.id}>
                <td>{leave.user_name}</td>
                <td>
                  {leave.start_date} → {leave.end_date}
                </td>
                <td>{leave.reason}</td>
                <td>
                  <Badge status={leave.status} />
                </td>
                <td className="text-muted">{leave.admin_comment || '—'}</td>
                <td>
                  {leave.status === 'pending' ? (
                    <Button size="sm" onClick={() => openReview(leave)}>
                      Review
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => openReview(leave)}>
                      Update
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </Table>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      {reviewing && (
        <Modal title={`Review leave — ${reviewing.user_name}`} onClose={() => setReviewing(null)} width="440px">
          {formError && <Alert type="error">{formError}</Alert>}
          <p className="text-muted" style={{ marginBottom: 16 }}>
            {reviewing.start_date} → {reviewing.end_date}: {reviewing.reason}
          </p>
          <form className={styles.form} onSubmit={handleSubmit}>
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
              label="Comment (optional)"
              textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className={styles.modalActions}>
              <Button type="button" variant="ghost" onClick={() => setReviewing(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                Save decision
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
