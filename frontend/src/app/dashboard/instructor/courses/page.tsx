'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import type { Course } from '../../../../types';

export default function InstructorCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) { try { setUser(JSON.parse(stored)); } catch {} }
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/courses/?limit=100&status=all', { noAuth: true });
      const all: Course[] = res.data || [];
      const userId = JSON.parse(localStorage.getItem('user') || '{}')?.id;
      // show all if no instructorId filter available, otherwise filter
      setCourses(userId ? all.filter((c: Course) => c.instructorId === userId || c.instructorId === 'system') : all);
    } catch { setCourses([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleTogglePublish = async (course: Course) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/courses/${course.id}`, { status: newStatus });
      setCourses(prev => prev.map(c => c.id === course.id ? { ...c, status: newStatus as any } : c));
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course? This action cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err) { console.error(err); } finally { setDeletingId(null); }
  };

  return (
    <div className="page-container">
      <div className="instructor-hero">
        <div>
          <h1>Manage Courses</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Create, edit, and publish your courses
          </p>
        </div>
        <Link href="/dashboard/instructor/courses/new" className="btn btn-primary">
          ＋ Create Course
        </Link>
      </div>

      {loading ? (
        <div className="page-loading" style={{ minHeight: '300px' }}>
          <div className="spinner" />
          <p>Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No courses found</h3>
          <p>Create your first course to get started</p>
          <Link href="/dashboard/instructor/courses/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="manage-table-wrapper">
          <table className="manage-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Status</th>
                <th>Level</th>
                <th>Enrollments</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id}>
                  <td>
                    <div className="table-course-title">
                      <span style={{ fontSize: '1.5rem' }}>📚</span>
                      <div>
                        <strong>{course.title}</strong>
                        <small style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                          {course.category || 'Uncategorized'}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${course.status}`}>{course.status}</span>
                  </td>
                  <td style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                    {course.level}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{course.enrollmentCount}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>★ {course.rating || '0.0'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/dashboard/instructor/courses/${course.id}`} className="btn btn-secondary btn-sm">
                        Edit
                      </Link>
                      <button
                        className={`btn btn-sm ${course.status === 'published' ? 'btn-amber' : 'btn-green'}`}
                        onClick={() => handleTogglePublish(course)}
                      >
                        {course.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(course.id)}
                        disabled={deletingId === course.id}
                      >
                        {deletingId === course.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
