'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../lib/api';
import { getUser } from '../../lib/auth';
import type { Assessment, Enrollment } from '../../types';

function AssessmentsContent() {
  const user = getUser();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [assessments, setAssessments] = useState<Record<string, Assessment[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get enrolled courses
        const enrollRes = await api.get<any>(`/enrollments/my?page=1&limit=20`);
        const myEnrollments: Enrollment[] = enrollRes?.data || enrollRes || [];
        setEnrollments(myEnrollments);

        // Fetch assessments for each enrolled course
        const assessMap: Record<string, Assessment[]> = {};
        await Promise.allSettled(
          myEnrollments.map(async (enr) => {
            try {
              const res = await api.get<any>(`/assessments/course/${enr.courseId}`);
              const list = Array.isArray(res) ? res : res?.data || [];
              if (list.length > 0) assessMap[enr.courseId] = list;
            } catch {}
          })
        );
        setAssessments(assessMap);
      } catch (err) {
        console.error('Failed to load assessments:', err);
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
        <p>Loading assessments...</p>
      </div>
    );
  }

  const hasAny = Object.keys(assessments).length > 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Assessments</h1>
        <p>Quizzes and assignments for your enrolled courses</p>
      </div>

      {!hasAny ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>No assessments yet</h3>
          <p>Enroll in a course and complete the lessons to unlock quizzes.</p>
          <Link href="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {enrollments
            .filter(enr => assessments[enr.courseId]?.length > 0)
            .map(enr => (
              <div key={enr.id}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  📚 {enr.course?.title || `Course ${enr.courseId.slice(0, 8)}...`}
                  <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                    Progress: {enr.progress || 0}%
                  </span>
                </h2>
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                  {assessments[enr.courseId]?.map((quiz) => (
                    <div key={quiz.id} className="card card-flat" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{
                          fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.6rem',
                          borderRadius: '999px', background: 'rgba(139,92,246,0.12)', color: '#c084fc', textTransform: 'uppercase'
                        }}>
                          {quiz.type}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {quiz.duration || 30} min
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.4 }}>{quiz.title}</h3>
                      {quiz.description && (
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                          {quiz.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span>🎯 Pass: {quiz.passingScore}%</span>
                        <span>❓ {quiz.questions?.length || '?'} questions</span>
                      </div>
                      <Link
                        href={`/assessments/${quiz.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ marginTop: 'auto', textAlign: 'center' }}
                      >
                        Take Quiz →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default function AssessmentsPage() {
  return (
    <ProtectedRoute>
      <AssessmentsContent />
    </ProtectedRoute>
  );
}
