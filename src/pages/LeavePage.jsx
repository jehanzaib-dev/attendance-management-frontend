import { useEffect, useState } from 'react';
import { extractErrorMessage, extractFieldErrors } from '../api/client';
import { fetchLeaves, submitLeave } from '../api/leave';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { Pagination } from '../components/ui/Pagination';
import { Spinner } from '../components/ui/Spinner';
import { Table } from '../components/ui/Table';
import { useAuth } from '../context/AuthContext';
import styles from './LeavePage.module.css';

const emptyForm = { start_date: '', end_date: '', reason: '' };

export function LeavePage() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function load(targetPage) {
    setLoading(true);
    try {
      // This page is "my own leave requests" — always scope to the signed-in
      // user. Without this, anyone holding approve_leave (e.g. teacher, admin)
      // would see every user's requests here instead of just their own.
      const res = await fetchLeaves({ page: targetPage, user_id: user.id });
      setLeaves(res.data);
      setMeta(res.meta);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await submitLeave(form);
      setForm(emptyForm);
      setSuccess('Leave request submitted for admin approval.');
      setPage(1);
      load(1);
    } catch (err) {
      setError(extractErrorMessage(err));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Leave</h1>
        <p className="page-subtitle">Request time off and track approval status.</p>
      </div>

      <div className={styles.layout}>
        <Card title="Request leave">
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.dateRow}>
              <Input
                id="start_date"
                label="From"
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                error={fieldErrors.start_date?.[0]}
              />
              <Input
                id="end_date"
                label="To"
                type="date"
                required
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                error={fieldErrors.end_date?.[0]}
              />
            </div>
            <Input
              id="reason"
              label="Reason"
              textarea
              rows={4}
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              error={fieldErrors.reason?.[0]}
            />
            <Button type="submit" full loading={submitting}>
              Submit request
            </Button>
          </form>
        </Card>

        <div>
          {loading ? (
            <Spinner centered />
          ) : leaves.length === 0 ? (
            <EmptyState icon="📝" title="No leave requests yet" description="Submit one using the form." />
          ) : (
            <>
              <Table columns={['Dates', 'Reason', 'Status', 'Admin comment']}>
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td>
                      {leave.start_date} → {leave.end_date}
                    </td>
                    <td>{leave.reason}</td>
                    <td>
                      <Badge status={leave.status} />
                    </td>
                    <td className="text-muted">{leave.admin_comment || '—'}</td>
                  </tr>
                ))}
              </Table>
              <Pagination meta={meta} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
