import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/client';
import { createTask, deleteTask, fetchTasks, updateTask } from '../../api/tasks';
import { fetchUsers } from '../../api/users';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { RichTextEditor } from '../../components/ui/RichTextEditor';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

const emptyForm = { assigned_to: '', title: '', due_date: '', description: '' };

export function AdminTasksPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load(targetPage) {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage };
      if (statusFilter) params.status = statusFilter;
      const res = await fetchTasks(params);
      setTasks(res.data);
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
  }, [page, statusFilter]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditing(task);
    setForm({
      assigned_to: task.assigned_to,
      title: task.title,
      due_date: task.due_date,
      description: task.description,
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateTask(editing.id, form);
      } else {
        await createTask(form);
      }
      setModalOpen(false);
      load(page);
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    setError('');
    try {
      await deleteTask(task.id);
      load(page);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="page-container">
      <div className={`page-header ${styles.headerRow}`}>
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">Assign tasks to students and review submissions.</p>
        </div>
        <Button onClick={openCreate}>+ Assign task</Button>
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
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      {loading ? (
        <Spinner centered />
      ) : tasks.length === 0 ? (
        <EmptyState icon="📋" title="No tasks yet" description="Assign one using the button above." />
      ) : (
        <>
          <Table columns={['Title', 'Assigned to', 'Due', 'Status', 'Actions']}>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <a onClick={() => navigate(`/tasks/${task.id}`)} style={{ cursor: 'pointer', fontWeight: 600 }}>
                    {task.title}
                  </a>
                </td>
                <td>{task.assigned_to_name}</td>
                <td>{task.due_date}</td>
                <td>
                  <Badge status={task.status} />
                </td>
                <td>
                  <div className={styles.actionsCell}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(task)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(task)}>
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
        <Modal title={editing ? 'Edit task' : 'Assign task'} onClose={() => setModalOpen(false)} width="640px">
          {formError && <Alert type="error">{formError}</Alert>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formRow}>
              <Select
                id="assigned_to"
                label="Assign to"
                required
                value={form.assigned_to}
                onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              >
                <option value="">Select a student…</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
              <Input
                id="due_date"
                label="Due date"
                type="date"
                required
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
            <Input
              id="title"
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <RichTextEditor
              label="Description"
              value={form.description}
              onChange={(value) => setForm({ ...form, description: value })}
            />
            <div className={styles.modalActions}>
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Save changes' : 'Assign task'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
