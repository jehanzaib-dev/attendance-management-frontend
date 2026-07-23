import { useEffect, useState } from 'react';
import { createGrade, deleteGrade, fetchGrades, updateGrade } from '../../api/grades';
import { extractErrorMessage } from '../../api/client';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

const emptyForm = { grade_name: '', min_days: '', max_days: '' };

export function GradesPage() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetchGrades();
      setGrades(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(grade) {
    setEditing(grade);
    setForm({ grade_name: grade.grade_name, min_days: grade.min_days, max_days: grade.max_days });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    const payload = {
      grade_name: form.grade_name,
      min_days: Number(form.min_days),
      max_days: Number(form.max_days),
    };
    try {
      if (editing) {
        await updateGrade(editing.id, payload);
      } else {
        await createGrade(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(grade) {
    if (!window.confirm(`Delete grade "${grade.grade_name}"?`)) return;
    setError('');
    try {
      await deleteGrade(grade.id);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="page-container">
      <div className={`page-header ${styles.headerRow}`}>
        <div>
          <h1 className="page-title">Grade levels</h1>
          <p className="page-subtitle">Define attendance thresholds used to grade students.</p>
        </div>
        <Button onClick={openCreate}>+ Add grade</Button>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <Spinner centered />
      ) : grades.length === 0 ? (
        <EmptyState icon="🎓" title="No grade levels defined" description="Add one to get started." />
      ) : (
        <Table columns={['Grade', 'Min days', 'Max days', 'Actions']}>
          {grades.map((grade) => (
            <tr key={grade.id}>
              <td>
                <strong>{grade.grade_name}</strong>
              </td>
              <td>{grade.min_days}</td>
              <td>{grade.max_days}</td>
              <td>
                <div className={styles.actionsCell}>
                  <Button size="sm" variant="secondary" onClick={() => openEdit(grade)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(grade)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit grade' : 'Add grade'} onClose={() => setModalOpen(false)} width="420px">
          {formError && <Alert type="error">{formError}</Alert>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <Input
              id="grade_name"
              label="Grade name"
              required
              value={form.grade_name}
              onChange={(e) => setForm({ ...form, grade_name: e.target.value })}
            />
            <div className={styles.formRow}>
              <Input
                id="min_days"
                label="Min present days"
                type="number"
                min="0"
                required
                value={form.min_days}
                onChange={(e) => setForm({ ...form, min_days: e.target.value })}
              />
              <Input
                id="max_days"
                label="Max present days"
                type="number"
                min="0"
                required
                value={form.max_days}
                onChange={(e) => setForm({ ...form, max_days: e.target.value })}
              />
            </div>
            <div className={styles.modalActions}>
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Save changes' : 'Create grade'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
