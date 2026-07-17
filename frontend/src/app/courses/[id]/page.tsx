'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/api';
import { isAuthenticated, getUser } from '../../../lib/auth';
import type { Course, Module } from '../../../types';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const data = await api.get<Course>(`/courses/${courseId}`, { noAuth: true });
        setCourse(data);

        // Check enrollment status if logged in
        if (isAuthenticated()) {
          try {
            const enrollment = await api.get(`/enrollments/course/${courseId}`);
            if (enrollment && enrollment.id) setEnrolled(true);
          } catch {}
        }
      } catch (err) {
        console.error('Failed to fetch course:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  const toggleModule = (moduleId: string) => {
    setOpenModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  const handleEnroll = async () => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    setEnrolling(true);
    try {
      const user = getUser();
      // If course is paid, create payment first
      if (course && course.price > 0) {
        const payment = await api.post('/payments/', {
          learnerId: user?.id,
          courseId: course.id,
          amount: course.price,
          currency: course.currency,
        });
        // Process payment
        await api.post(`/payments/${payment.id}/process`);
      }

      // Enroll
      await api.post('/enrollments/', { courseId });
      setEnrolled(true);
      alert('Successfully enrolled! 🎉');
    } catch (err: any) {
      alert(err.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon">😕</div>
          <h3>Course not found</h3>
          <p>The course you&apos;re looking for doesn&apos;t exist</p>
          <Link href="/courses" className="btn btn-primary btn-sm">Back to Courses</Link>
        </div>
      </div>
    );
  }

  const totalLessons = course.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || 0;

  return (
    <div className="course-detail">
      <div className="course-detail-header">
        <Link href="/courses" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', marginBottom: '1rem', display: 'inline-block' }}>
          ← Back to Courses
        </Link>
        <h1>{course.title}</h1>
        <div className="course-meta-row">
          <span className="course-meta-item">
            <span className="level-badge">{course.level}</span>
          </span>
          {course.category && (
            <span className="course-meta-item">📁 {course.category}</span>
          )}
          {course.language && (
            <span className="course-meta-item">🌐 {course.language}</span>
          )}
          {course.duration && (
            <span className="course-meta-item">⏱️ {course.duration}</span>
          )}
          <span className="course-meta-item">👥 {course.enrollmentCount} enrolled</span>
          {course.rating > 0 && (
            <span className="course-meta-item">⭐ {course.rating} ({course.reviewCount} reviews)</span>
          )}
        </div>
      </div>

      <div className="course-detail-body">
        {/* Main Content */}
        <div className="course-main">
          {/* Description */}
          <div className="card card-flat" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>About this Course</h2>
            <p style={{ lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
              {course.description}
            </p>
          </div>

          {/* Learning Outcomes */}
          {course.learningOutcomes && course.learningOutcomes.length > 0 && (
            <div className="card card-flat" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>What You&apos;ll Learn</h2>
              <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {course.learningOutcomes.map((outcome, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <span style={{ color: '#34d399' }}>✓</span> {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Requirements */}
          {course.requirements && course.requirements.length > 0 && (
            <div className="card card-flat" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Requirements</h2>
              <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
                {course.requirements.map((req, i) => (
                  <li key={i} style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Curriculum */}
          {course.modules && course.modules.length > 0 && (
            <div className="curriculum-section">
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
                Curriculum — {course.modules.length} modules, {totalLessons} lessons
              </h2>
              {course.modules
                .sort((a, b) => a.order - b.order)
                .map((mod) => (
                  <div key={mod.id} className="module-card">
                    <div
                      className="module-header"
                      onClick={() => toggleModule(mod.id)}
                    >
                      <span>
                        {openModules.has(mod.id) ? '▾' : '▸'} {mod.title}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {mod.lessons?.length || 0} lessons
                      </span>
                    </div>
                    {openModules.has(mod.id) && mod.lessons && (
                      <ul className="lesson-list">
                        {mod.lessons
                          .sort((a, b) => a.order - b.order)
                          .map((lesson) => (
                            <li key={lesson.id} className="lesson-item">
                              <span className="lesson-icon">
                                {lesson.videoUrl ? '▶' : '📄'}
                              </span>
                              <span style={{ flex: 1 }}>{lesson.title}</span>
                              {lesson.duration && (
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                  {lesson.duration}
                                </span>
                              )}
                              {lesson.isFree && (
                                <span className="level-badge" style={{ fontSize: '0.65rem' }}>Free</span>
                              )}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="course-sidebar">
          <div className="sidebar-card">
            <div className="sidebar-price">
              {course.price === 0 ? 'Free' : `$${course.price}`}
            </div>
            <ul className="sidebar-info">
              <li><span>Level</span><span>{course.level}</span></li>
              {course.duration && <li><span>Duration</span><span>{course.duration}</span></li>}
              <li><span>Modules</span><span>{course.modules?.length || 0}</span></li>
              <li><span>Lessons</span><span>{totalLessons}</span></li>
              <li><span>Students</span><span>{course.enrollmentCount}</span></li>
              {course.language && <li><span>Language</span><span>{course.language}</span></li>}
            </ul>
            {enrolled ? (
              <Link href="/dashboard" className="btn btn-green btn-block">
                Go to Dashboard ✓
              </Link>
            ) : (
              <button
                className="btn btn-primary btn-block"
                onClick={handleEnroll}
                disabled={enrolling}
              >
                {enrolling ? 'Processing...' : course.price === 0 ? 'Enroll for Free' : `Enroll — $${course.price}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
