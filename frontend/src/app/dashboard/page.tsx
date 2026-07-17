'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../lib/api';
import { getUser } from '../../lib/auth';
import type { Enrollment, Certificate, Notification } from '../../types';

function DashboardContent() {
  const user = getUser();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollRes, certRes, notifRes] = await Promise.allSettled([
          api.get(`/enrollments/my?page=1&limit=10`),
          api.get(`/certificates/user/${user?.id}`),
          api.get(`/notifications/user/${user?.id}`),
        ]);

        if (enrollRes.status === 'fulfilled') {
          setEnrollments(enrollRes.value?.data || enrollRes.value || []);
        }
        if (certRes.status === 'fulfilled') {
          setCertificates(Array.isArray(certRes.value) ? certRes.value : certRes.value?.data || []);
        }
        if (notifRes.status === 'fulfilled') {
          setNotifications(Array.isArray(notifRes.value) ? notifRes.value : notifRes.value?.data || []);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchData();
  }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome back, {user?.firstName || 'Learner'} 👋</h1>
        <p>Here&apos;s your learning progress overview</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-value gradient-blue">{enrollments.length}</div>
          <div className="stat-label">Enrolled Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value gradient-green">
            {enrollments.filter(e => e.status === 'completed').length}
          </div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-value gradient-amber">{certificates.length}</div>
          <div className="stat-label">Certificates</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔔</div>
          <div className="stat-value gradient-pink">
            {notifications.filter(n => !n.isRead).length}
          </div>
          <div className="stat-label">Unread Notifications</div>
        </div>
      </div>

      {/* My Courses */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>My Courses</h2>
          <Link href="/courses" className="btn btn-secondary btn-sm">Browse More</Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📖</div>
            <h3>No courses yet</h3>
            <p>Start your learning journey by enrolling in a course</p>
            <Link href="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>
          </div>
        ) : (
          <div className="grid">
            {enrollments.slice(0, 6).map((enrollment) => (
              <div key={enrollment.id} className="card card-flat">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className={`status-badge status-${enrollment.status}`}>{enrollment.status}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(enrollment.enrolledAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>
                  {enrollment.course?.title || `Course ${enrollment.courseId.slice(0, 8)}...`}
                </h3>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${enrollment.progress || 0}%` }}></div>
                </div>
                <div className="progress-text">{enrollment.progress || 0}% complete</div>
                <div style={{ marginTop: '1rem' }}>
                  <Link href={`/courses/${enrollment.courseId}`} className="btn btn-secondary btn-sm" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
                    Continue Learning →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Certificates */}
      {certificates.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>My Certificates</h2>
            <Link href="/certificates" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Certificate</th>
                  <th>Course</th>
                  <th>Issued</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {certificates.slice(0, 5).map((cert) => (
                  <tr key={cert.id}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cert.certificateNumber}</td>
                    <td>{cert.courseTitle}</td>
                    <td>{new Date(cert.issuedAt).toLocaleDateString()}</td>
                    <td><span className={`status-badge status-${cert.status}`}>{cert.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>Recent Notifications</h2>
          <div className="card card-flat">
            <ul className="event-list">
              {notifications.slice(0, 8).map((notif) => (
                <li key={notif.id} className="event-item">
                  <span className="event-dot"></span>
                  <div className="event-content">
                    <strong style={{ fontSize: '0.9rem' }}>{notif.subject}</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      {notif.message}
                    </p>
                    <span className="event-time">{new Date(notif.createdAt).toLocaleString()}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
