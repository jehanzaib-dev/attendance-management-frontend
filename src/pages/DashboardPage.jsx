import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAttendances, markAttendance } from '../api/attendance';
import { extractErrorMessage } from '../api/client';
import { fetchLeaveSummary } from '../api/leave';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { StatsRow } from '../components/ui/StatsRow';
import { useAuth } from '../context/AuthContext';
import styles from './DashboardPage.module.css';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [markedToday, setMarkedToday] = useState(false);
  const [summary, setSummary] = useState(null);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [attendanceRes, summaryRes] = await Promise.all([
        fetchAttendances({ date: todayIso() }),
        fetchLeaveSummary(),
      ]);
      setMarkedToday(attendanceRes.data.length > 0);
      setSummary(summaryRes);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleMarkAttendance() {
    setMarking(true);
    setMessage(null);
    try {
      await markAttendance();
      setMarkedToday(true);
      setMessage({ type: 'success', text: 'Attendance marked for today. See you tomorrow!' });
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
      if (err.response?.status === 422) setMarkedToday(true);
    } finally {
      setMarking(false);
    }
  }

  if (loading) return <Spinner centered />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className={styles.greeting}>Hi, {user?.name?.split(' ')[0]} 👋</h1>
        <p className={styles.date}>
          {new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {message && <Alert type={message.type}>{message.text}</Alert>}

      <StatsRow
        stats={[
          { label: 'Approved leaves', value: summary?.approved_leaves ?? '—' },
          { label: 'Leave days availed', value: summary?.leave_days_availed ?? '—' },
          { label: 'Pending leaves', value: summary?.pending_leaves ?? '—' },
          { label: 'Rejected leaves', value: summary?.rejected_leaves ?? '—' },
        ]}
      />

      <div className={styles.actionsGrid}>
        <Card className={styles.actionCard}>
          <div className={styles.actionIcon}>🗓️</div>
          <div className={styles.actionTitle}>Mark Attendance</div>
          <p className={styles.actionDesc}>
            {markedToday
              ? "You're marked present for today. Nice work!"
              : 'Check yourself in for today — this can only be done once per day.'}
          </p>
          <div className={styles.actionFooter}>
            <Button full onClick={handleMarkAttendance} loading={marking} disabled={markedToday}>
              {markedToday ? 'Already marked' : 'Mark attendance'}
            </Button>
          </div>
        </Card>

        <Card className={styles.actionCard}>
          <div className={styles.actionIcon}>📝</div>
          <div className={styles.actionTitle}>Request Leave</div>
          <p className={styles.actionDesc}>
            Submit a leave request with a date range and reason for admin approval.
          </p>
          <div className={styles.actionFooter}>
            <Button full variant="secondary" onClick={() => navigate('/leave')}>
              Request leave
            </Button>
          </div>
        </Card>

        <Card className={styles.actionCard}>
          <div className={styles.actionIcon}>📊</div>
          <div className={styles.actionTitle}>View Attendance</div>
          <p className={styles.actionDesc}>Browse your full daily attendance history and status.</p>
          <div className={styles.actionFooter}>
            <Button full variant="secondary" onClick={() => navigate('/attendance')}>
              View history
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
