import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../../api/client';
import { fetchAdminDashboard } from '../../api/reports';
import { fetchUsers } from '../../api/users';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Spinner';
import { StatsRow } from '../../components/ui/StatsRow';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

export function AdminReportsPage() {
  const [range, setRange] = useState({ start_date: '', end_date: '' });
  const [studentFilter, setStudentFilter] = useState('');
  const [students, setStudents] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(params = {}) {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminDashboard(params);
      setMetrics(res.metrics);
      setReports(res.student_reports);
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
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function buildParams() {
    const params = {};
    if (range.start_date && range.end_date) {
      params.start_date = range.start_date;
      params.end_date = range.end_date;
    }
    if (studentFilter) {
      params.user_id = studentFilter;
    }
    return params;
  }

  function handleFilter(event) {
    event.preventDefault();
    load(buildParams());
  }

  function handleStudentChange(event) {
    const value = event.target.value;
    setStudentFilter(value);
    load({
      ...(range.start_date && range.end_date
        ? { start_date: range.start_date, end_date: range.end_date }
        : {}),
      ...(value ? { user_id: value } : {}),
    });
  }

  function handleReset() {
    setRange({ start_date: '', end_date: '' });
    setStudentFilter('');
    load();
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">System-wide attendance metrics and per-student summaries.</p>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleFilter} className={styles.filterRow}>
        <Select
          label="Student"
          className={styles.filterField}
          value={studentFilter}
          onChange={handleStudentChange}
        >
          <option value="">All students</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Input
          label="From"
          type="date"
          className={styles.filterField}
          value={range.start_date}
          onChange={(e) => setRange({ ...range, start_date: e.target.value })}
        />
        <Input
          label="To"
          type="date"
          className={styles.filterField}
          value={range.end_date}
          onChange={(e) => setRange({ ...range, end_date: e.target.value })}
        />
        <Button type="submit">Apply range</Button>
        <Button type="button" variant="ghost" onClick={handleReset}>
          Reset to today
        </Button>
      </form>

      {loading ? (
        <Spinner centered />
      ) : (
        <>
          <StatsRow
            stats={[
              { label: 'Total students', value: metrics?.total_students ?? 0 },
              { label: 'Present', value: metrics?.present ?? 0 },
              { label: 'Absent', value: metrics?.absent ?? 0 },
              { label: 'On leave', value: metrics?.leave ?? 0 },
              { label: 'Total marked', value: metrics?.total_marked ?? 0 },
            ]}
          />

          <Table columns={['Student', 'Email', 'Present', 'Absent', 'Leave', 'Attendance %', 'Grade']}>
            {reports.map((report) => (
              <tr key={report.student_id}>
                <td>{report.student_name}</td>
                <td className="text-muted">{report.student_email}</td>
                <td>{report.present_days}</td>
                <td>{report.absent_days}</td>
                <td>{report.leave_days}</td>
                <td>{report.attendance_percentage}%</td>
                <td>
                  <Badge tone={report.grade === 'N/A' ? 'neutral' : 'success'}>{report.grade}</Badge>
                </td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </div>
  );
}
