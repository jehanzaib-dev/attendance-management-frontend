import { useEffect, useState } from 'react';
import {
  createAttendance,
  deleteAttendance,
  fetchAttendances,
  updateAttendance,
} from '../../api/attendance';
import { extractErrorMessage } from '../../api/client';
import { fetchUsers } from '../../api/users';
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

const STATUS_OPTIONS = ['present', 'absent', 'leave'];

export function AdminAttendancePage() {
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ user_id: '', date: '', status: 'present' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load(targetPage) {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage };
      if (dateFilter) params.date = dateFilter;
      if (userFilter) params.user_id = userFilter;
      const res = await fetchAttendances(params);
      setRecords(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers({ role: 'student' }).then((res) => setStudents(res.data));
  }, []);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, dateFilter, userFilter]);

  function openCreate() {
    setEditing(null);
    setForm({ user_id: '', date: '', status: 'present' });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(record) {
    setEditing(record);
    setForm({ user_id: record.user_id, date: record.date, status: record.status });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateAttendance(editing.id, { user_id: form.user_id, date: form.date, status: form.status });
      } else {
        await createAttendance(form);
      }
      setModalOpen(false);
      load(page);
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(record) {
    if (!window.confirm(`Delete attendance record for ${record.user_name} on ${record.date}?`)) return;
    setError('');
    try {
      await deleteAttendance(record.id);
      load(page);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="page-container">
      <div className={`page-header ${styles.headerRow}`}>
        <div>
          <h1 className="page-title">Attendance records</h1>
          <p className="page-subtitle">View, add, edit, or remove any student's attendance.</p>
        </div>
        <Button onClick={openCreate}>+ Add record</Button>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className={styles.filterRow}>
        <Select
          label="Student"
          className={styles.filterField}
          value={userFilter}
          onChange={(e) => {
            setPage(1);
            setUserFilter(e.target.value);
          }}
        >
          <option value="">All students</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Input
          label="Date"
          type="date"
          className={styles.filterField}
          value={dateFilter}
          onChange={(e) => {
            setPage(1);
            setDateFilter(e.target.value);
          }}
        />
      </div>

      {loading ? (
        <Spinner centered />
      ) : records.length === 0 ? (
        <EmptyState icon="🗂️" title="No attendance records found" />
      ) : (
        <>
          <Table columns={['Date', 'Student', 'Status', 'Marked at', 'Actions']}>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.date}</td>
                <td>{record.user_name}</td>
                <td>
                  <Badge status={record.status} />
                </td>
                <td className="text-muted">
                  {record.marked_at ? new Date(record.marked_at).toLocaleString() : '—'}
                </td>
                <td>
                  <div className={styles.actionsCell}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(record)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(record)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit attendance record' : 'Add attendance record'} onClose={() => setModalOpen(false)} width="420px">
          {formError && <Alert type="error">{formError}</Alert>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <Select
              id="user_id"
              label="Student"
              required
              disabled={Boolean(editing)}
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            >
              <option value="">Select a student…</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <Input
              id="date"
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <Select
              id="status"
              label="Status"
              required
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
            <div className={styles.modalActions}>
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Save changes' : 'Add record'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
