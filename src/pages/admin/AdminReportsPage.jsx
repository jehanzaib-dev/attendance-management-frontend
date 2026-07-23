import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../../api/client';
import { fetchAdminDashboard } from '../../api/reports';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { StatsRow } from '../../components/ui/StatsRow';
import { Table } from '../../components/ui/Table';
import styles from './AdminPages.module.css';

export function AdminReportsPage() {
  const [range, setRange] = useState({ start_date: '', end_date: '' });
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
    load();
  }, []);

  function handleFilter(event) {
    event.preventDefault();
    const params = {};
    if (range.start_date && range.end_date) {
      params.start_date = range.start_date;
      params.end_date = range.end_date;
    }
    load(params);
  }

  function handleReset() {
    setRange({ start_date: '', end_date: '' });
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
