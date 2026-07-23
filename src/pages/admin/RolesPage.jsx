import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../../api/client';
import { createRole, deleteRole, fetchPermissions, fetchRoles, updateRole } from '../../api/roles';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import styles from './AdminPages.module.css';

const emptyForm = { name: '', description: '', permissions: [] };

export function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [rolesRes, permissionsRes] = await Promise.all([fetchRoles(), fetchPermissions()]);
      setRoles(rolesRes.data);
      setPermissions(permissionsRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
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

  function openEdit(role) {
    setEditing(role);
    setForm({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || [],
    });
    setFormError('');
    setModalOpen(true);
  }

  function togglePermission(name) {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(name)
        ? prev.permissions.filter((p) => p !== name)
        : [...prev.permissions, name],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await updateRole(editing.id, form);
      } else {
        await createRole(form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(role) {
    if (!window.confirm(`Delete role "${role.name}"? This cannot be undone.`)) return;
    setError('');
    try {
      await deleteRole(role.id);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  if (loading) return <Spinner centered />;

  return (
    <div className="page-container">
      <div className={`page-header ${styles.headerRow}`}>
        <div>
          <h1 className="page-title">Roles & Permissions</h1>
          <p className="page-subtitle">
            Create custom roles and choose exactly which actions each one can perform.
          </p>
        </div>
        <Button onClick={openCreate}>+ Create role</Button>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className={styles.roleGrid}>
        {roles.map((role) => (
          <Card key={role.id} className={styles.roleCard}>
            <div className={styles.roleName}>{role.name}</div>
            <div className={styles.roleDesc}>{role.description || 'No description'}</div>
            <div className={styles.chipRow}>
              {role.permissions?.length ? (
                role.permissions.map((p) => (
                  <span key={p} className={styles.chip}>
                    {p}
                  </span>
                ))
              ) : (
                <span className="text-muted">No permissions assigned</span>
              )}
            </div>
            <div className={styles.roleMeta}>{role.users_count ?? 0} user(s) with this role</div>
            <div className={styles.actionsCell}>
              <Button size="sm" variant="secondary" onClick={() => openEdit(role)}>
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleDelete(role)}>
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {modalOpen && (
        <Modal title={editing ? `Edit "${editing.name}" role` : 'Create role'} onClose={() => setModalOpen(false)} width="560px">
          {formError && <Alert type="error">{formError}</Alert>}
          <form className={styles.form} onSubmit={handleSubmit}>
            <Input
              id="name"
              label="Role name"
              required
              placeholder="e.g. teacher, hr"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              id="description"
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <div>
              <label className="page-subtitle" style={{ display: 'block', marginBottom: 8 }}>
                Permissions
              </label>
              <div className={styles.checkboxGrid}>
                {permissions.map((permission) => (
                  <label key={permission.id} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      checked={form.permissions.includes(permission.name)}
                      onChange={() => togglePermission(permission.name)}
                    />
                    <span>
                      {permission.name}
                      <span className={styles.checkboxDesc}>{permission.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.modalActions}>
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Save changes' : 'Create role'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
