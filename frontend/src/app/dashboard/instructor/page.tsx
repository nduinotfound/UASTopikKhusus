'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';
import type { Course } from '../../../types';

export default function InstructorDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ firstName?: string; lastName?: string; email?: string; id?: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const fetchCourses = async () => {
      try {
        const res = await api.get<any>(`/courses/instructor/${user.id}`);
        setCourses(res.data || res || []);
      } catch {
        // fallback: fetch all and filter by instructorId
        try {
          const res2 = await api.get<any>('/courses/?limit=100', { noAuth: true });
          const all: Course[] = res2.data || [];
          setCourses(all.filter(c => c.instructorId === user.id));
        } catch { setCourses([]); }
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [user]);

  const totalEnrollments = courses.reduce((s, c) => s + (c.enrollmentCount || 0), 0);
  const published = courses.filter(c => c.status === 'published').length;
  const drafts = courses.filter(c => c.status === 'draft').length;

  return (
    <div className="page-container">
      <div className="instructor-hero">
        <div className="instructor-hero-text">
          <h1>Instructor Dashboard</h1>
          <p>Welcome back, <span className="gradient-text">{user?.firstName || 'Instructor'}</span> 👋</p>
        </div>
        <Link href="/dashboard/instructor/courses/new" className="btn btn-primary">
          ＋ Create New Course
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2.5rem' }}>
        <div className="stat-card stat-blue">
          <div className="stat-icon">📚</div>
          <div className="stat-value">{courses.length}</div>
          <div className="stat-label">Total Courses</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{published}</div>
          <div className="stat-label">Published</div>
        </div>
        <div className="stat-card stat-amber">
          <div className="stat-icon">✏️</div>
          <div className="stat-value">{drafts}</div>
          <div className="stat-label">Drafts</div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{totalEnrollments}</div>
          <div className="stat-label">Total Enrollments</div>
        </div>
      </div>

      {/* My Courses */}
      <div className="section-header-row">
        <h2 className="section-title-left">My Courses</h2>
        <Link href="/dashboard/instructor/courses" className="btn btn-secondary btn-sm">
          Manage All →
        </Link>
      </div>

      {loading ? (
        <div className="page-loading" style={{ minHeight: '200px' }}>
          <div className="spinner" />
          <p>Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <h3>No courses yet</h3>
          <p>Start sharing your knowledge with the world</p>
          <Link href="/dashboard/instructor/courses/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="instructor-course-list">
          {courses.slice(0, 5).map((course) => (
            <div key={course.id} className="instructor-course-row">
              <div className="instructor-course-thumb">
                {course.thumbnail && !course.thumbnail.startsWith('http') ? '📚' :
                  course.thumbnail ? <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} /> : '📚'}
              </div>
              <div className="instructor-course-info">
                <h3>{course.title}</h3>
                <p>{course.shortDescription || course.description}</p>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span className={`status-badge status-${course.status}`}>{course.status}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {course.enrollmentCount} enrolled
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    ★ {course.rating || '0.0'}
                  </span>
                </div>
              </div>
              <div className="instructor-course-actions">
                <Link href={`/dashboard/instructor/courses/${course.id}`} className="btn btn-secondary btn-sm">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
