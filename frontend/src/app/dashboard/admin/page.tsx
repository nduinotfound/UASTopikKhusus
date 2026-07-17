'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../../components/ProtectedRoute';
import api from '../../../lib/api';
import type { DashboardData, AnalyticsEvent, CourseAnalytics } from '../../../types';

function AdminDashboardContent() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [courseAnalytics, setCourseAnalytics] = useState<CourseAnalytics[]>([]);
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, coursesRes, eventsRes] = await Promise.allSettled([
          api.get('/analytics/dashboard'),
          api.get('/analytics/courses'),
          api.get('/analytics/events?limit=20'),
        ]);

        if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
        if (coursesRes.status === 'fulfilled') {
          setCourseAnalytics(Array.isArray(coursesRes.value) ? coursesRes.value : coursesRes.value?.data || []);
        }
        if (eventsRes.status === 'fulfilled') {
          setEvents(Array.isArray(eventsRes.value) ? eventsRes.value : eventsRes.value?.data || []);
        }
      } catch (err) {
        console.error('Admin dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📊 Admin Analytics</h1>
        <p>Platform-wide statistics and insights</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-value gradient-blue">{dashboard?.totalCourses ?? 0}</div>
          <div className="stat-label">Total Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value gradient-purple" style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {dashboard?.totalLearners ?? 0}
          </div>
          <div className="stat-label">Total Learners</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎓</div>
          <div className="stat-value gradient-green">{dashboard?.totalEnrollments ?? 0}</div>
          <div className="stat-label">Total Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-value gradient-amber">
            ${(dashboard?.totalRevenue ?? 0).toLocaleString()}
          </div>
          <div className="stat-label">Total Revenue</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-value gradient-pink">{dashboard?.totalCertificates ?? 0}</div>
          <div className="stat-label">Certificates Issued</div>
        </div>
      </div>

      {/* Course Analytics Table */}
      {courseAnalytics.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>Course Performance</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Enrollments</th>
                  <th>Completion Rate</th>
                  <th>Avg Score</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {courseAnalytics.map((ca) => (
                  <tr key={ca.courseId}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{ca.courseTitle}</td>
                    <td>{ca.totalEnrollments}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="progress-bar" style={{ width: '80px' }}>
                          <div className="progress-fill" style={{ width: `${ca.completionRate}%` }}></div>
                        </div>
                        <span>{ca.completionRate}%</span>
                      </div>
                    </td>
                    <td>{ca.averageScore}%</td>
                    <td style={{ color: '#34d399', fontWeight: 600 }}>${ca.totalRevenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Events */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>Recent Platform Events</h2>
        {events.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No events yet</h3>
            <p>Platform events will appear here as users interact with the system</p>
          </div>
        ) : (
          <div className="card card-flat">
            <ul className="event-list">
              {events.map((event, i) => (
                <li key={event.id || i} className="event-item">
                  <span className="event-dot"></span>
                  <div className="event-content">
                    <span className="event-type">{event.eventType}</span>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      {typeof event.data === 'string' ? event.data : JSON.stringify(event.data)}
                    </p>
                    <span className="event-time">{new Date(event.timestamp).toLocaleString()}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
