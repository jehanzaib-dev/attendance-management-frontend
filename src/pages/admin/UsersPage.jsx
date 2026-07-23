import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../../api/client';
import { fetchRoles } from '../../api/roles';
import { fetchUsers, updateUserRole } from '../../api/users';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingUserId, setSavingUserId] = useState(null);

  async function load(targetPage, role) {
    setLoading(true);
    setError('');
    try {
      const res = await fetchUsers({ page: targetPage, ...(role ? { role } : {}) });
      setUsers(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRoles().then((res) => setRoles(res.data));
  }, []);

  useEffect(() => {
    load(page, roleFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, roleFilter]);

  async function handleRoleChange(user, roleName) {
    setSavingUserId(user.id);
    setError('');
    try {
      await updateUserRole(user.id, roleName);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: roleName } : u))
      );
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">All registered users and their assigned role.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <div className={styles.filterRow}>
        <Select
          id="role-filter"
          label="Filter by role"
          className={styles.filterField}
          value={roleFilter}
          onChange={(e) => {
            setPage(1);
            setRoleFilter(e.target.value);
          }}
        >
          <option value="">All roles</option>
          {roles.map((role) => (
            <option key={role.id} value={role.name}>
              {role.name}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <Spinner centered />
      ) : users.length === 0 ? (
        <EmptyState icon="👥" title="No users found" />
      ) : (
        <>
          <Table columns={['Name', 'Email', 'Role', 'Assign role']}>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td className="text-muted">{user.email}</td>
                <td>
                  <Badge tone="info">{user.role}</Badge>
                </td>
                <td>
                  <Select
                    value={user.role || ''}
                    disabled={savingUserId === user.id}
                    onChange={(e) => handleRoleChange(user, e.target.value)}
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </Select>
                </td>
              </tr>
            ))}
          </Table>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
