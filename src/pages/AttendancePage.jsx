import { useEffect, useState } from 'react';
import { fetchAttendances, markAttendance } from '../api/attendance';
import { extractErrorMessage } from '../api/client';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Spinner } from '../components/ui/Spinner';
import { Table } from '../components/ui/Table';
import { useAuth } from '../context/AuthContext';
import styles from './AttendancePage.module.css';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function AttendancePage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState(null);

  const markedToday = records.some((r) => r.date === todayIso()) && page === 1;

  async function load(targetPage) {
    setLoading(true);
    try {
      // This page is "my own attendance" — always scope to the signed-in user.
      // Without this, a user with manage_attendance (e.g. admin) would see
      // everyone's records here instead of just their own.
      const res = await fetchAttendances({ page: targetPage, user_id: user.id });
      setRecords(res.data);
      setMeta(res.meta);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleMark() {
    setMarking(true);
    setMessage(null);
    try {
      await markAttendance();
      setMessage({ type: 'success', text: 'Attendance marked for today.' });
      setPage(1);
      load(1);
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="page-container">
      <div className={`page-header ${styles.headerRow}`}>
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Your daily attendance history.</p>
        </div>
        <Button onClick={handleMark} loading={marking} disabled={markedToday}>
          {markedToday ? 'Already marked today' : 'Mark today present'}
        </Button>
      </div>

      {message && <Alert type={message.type}>{message.text}</Alert>}

      {loading ? (
        <Spinner centered />
      ) : records.length === 0 ? (
        <EmptyState icon="🗓️" title="No attendance records yet" description="Mark your first day above." />
      ) : (
        <>
          <Table columns={['Date', 'Status', 'Marked at']}>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.date}</td>
                <td>
                  <Badge status={record.status} />
                </td>
                <td className="text-muted">
                  {record.marked_at ? new Date(record.marked_at).toLocaleTimeString() : '—'}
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
