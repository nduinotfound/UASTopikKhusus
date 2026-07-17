'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../lib/api';
import { getUser } from '../../lib/auth';
import type { Payment, Course } from '../../types';
import Link from 'next/link';

function PaymentsContent() {
  const user = getUser();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [courseMap, setCourseMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaymentsAndCourses = async () => {
      try {
        // 1. Fetch user payments
        const paymentRes = await api.get<Payment[]>(`/payments/user/${user?.id}`);
        const paymentList = Array.isArray(paymentRes) ? paymentRes : [];
        setPayments(paymentList);

        // 2. Resolve unique course titles
        const uniqueCourseIds = Array.from(new Set(paymentList.map((p) => p.courseId)));
        const courseTitles: Record<string, string> = {};

        await Promise.allSettled(
          uniqueCourseIds.map(async (courseId) => {
            try {
              const courseData = await api.get<Course>(`/courses/${courseId}`, { noAuth: true });
              if (courseData && courseData.title) {
                courseTitles[courseId] = courseData.title;
              }
            } catch {
              courseTitles[courseId] = `Course (${courseId.slice(0, 8)})`;
            }
          })
        );

        setCourseMap(courseTitles);
      } catch (err) {
        console.error('Failed to fetch payments data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchPaymentsAndCourses();
    }
  }, [user?.id]);

  // Calculate metrics
  const totalSpent = payments
    .filter((p) => p.status === 'success')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const completedCount = payments.filter((p) => p.status === 'success').length;
  const pendingCount = payments.filter((p) => p.status === 'pending' || p.status === 'processing').length;

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading transaction history...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💳 Payment History</h1>
        <p>Manage your purchases, transactions, and invoice history</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-value gradient-green" style={{ background: 'var(--gradient-green)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="stat-label">Total Invested</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value gradient-blue">{completedCount}</div>
          <div className="stat-label">Successful Payments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-value gradient-amber">{pendingCount}</div>
          <div className="stat-label">Pending Purchases</div>
        </div>
      </div>

      {/* Transactions Section */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>All Transactions</h2>
      {payments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💸</div>
          <h3>No transactions found</h3>
          <p>You haven&apos;t made any purchases yet.</p>
          <Link href="/courses" className="btn btn-primary btn-sm">Explore Courses</Link>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Course Name</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    {payment.transactionId || payment.id}
                  </td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                    {courseMap[payment.courseId] || 'Loading...'}
                  </td>
                  <td style={{ fontWeight: 600, color: payment.status === 'success' ? '#34d399' : 'inherit' }}>
                    ${Number(payment.amount).toFixed(2)} {payment.currency?.toUpperCase() || 'USD'}
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{payment.paymentMethod}</td>
                  <td>
                    <span className={`status-badge status-${payment.status}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td>
                    {new Date(payment.paidAt || payment.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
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

export default function PaymentsPage() {
  return (
    <ProtectedRoute>
      <PaymentsContent />
    </ProtectedRoute>
  );
}
