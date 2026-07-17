'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../lib/api';
import { getUser } from '../../lib/auth';
import type { Certificate } from '../../types';
import Link from 'next/link';

function CertificatesContent() {
  const user = getUser();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const res = await api.get<Certificate[]>(`/certificates/user/${user?.id}`);
        setCertificates(Array.isArray(res) ? res : []);
      } catch (err) {
        console.error('Failed to fetch certificates:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchCertificates();
    }
  }, [user?.id]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading your certificates...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏆 My Certificates</h1>
        <p>View, print, and share your earned credentials and achievements</p>
      </div>

      {certificates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <h3>No certificates earned yet</h3>
          <p>Complete courses and pass the assessments to receive your certification.</p>
          <Link href="/courses" className="btn btn-primary btn-sm">Start Learning</Link>
        </div>
      ) : (
        <div className="grid">
          {certificates.map((cert) => (
            <div key={cert.id} className="card card-cert card-flat" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                  <div className="icon-wrapper">🏆</div>
                  <span className={`status-badge status-${cert.status}`}>{cert.status}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                  {cert.courseTitle}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', fontFamily: 'monospace' }}>
                  ID: {cert.certificateNumber}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <div>📅 Issued on: <strong>{new Date(cert.issuedAt).toLocaleDateString()}</strong></div>
                  {cert.grade && <div>📈 Grade: <strong>{cert.grade}</strong></div>}
                  {cert.score !== undefined && <div>🎯 Score: <strong>{cert.score}%</strong></div>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setSelectedCert(cert)}
                >
                  View Certificate
                </button>
                <Link
                  href={`/certificates/verify?code=${cert.certificateNumber}`}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Verify Page
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Viewer Modal (with print styling) */}
      {selectedCert && (
        <div className="modal-backdrop" onClick={() => setSelectedCert(null)} style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 9999, padding: '1.5rem'
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '850px', width: '100%', background: '#111', borderRadius: '16px',
            border: '1px solid var(--glass-border)', overflow: 'hidden', animation: 'dropdownIn 0.25s ease'
          }}>
            {/* Modal Actions */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '1rem 1.5rem', borderBottom: '1px solid var(--glass-border)',
              background: 'rgba(255,255,255,0.02)'
            }} className="no-print">
              <span style={{ fontWeight: 600 }}>Certificate Preview</span>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-green btn-sm" onClick={handlePrint}>Print / Save as PDF</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setSelectedCert(null)}>Close</button>
              </div>
            </div>

            {/* Certificate Template */}
            <div className="certificate-print-area" style={{
              padding: '4rem 3rem', background: '#ffffff', color: '#111111',
              textAlign: 'center', position: 'relative', border: '20px double #c084fc',
              margin: '1.5rem', borderRadius: '8px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
            }}>
              {/* Border decoration */}
              <div style={{
                border: '2px solid #8b5cf6', padding: '2rem 1.5rem', minHeight: '400px',
                display: 'flex', flexDirection: 'column', justifyContent: 'center'
              }}>
                <h4 style={{ color: '#8b5cf6', letterSpacing: '4px', textTransform: 'uppercase', fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: 700 }}>
                  Certificate of Completion
                </h4>
                <p style={{ color: '#666', fontStyle: 'italic', fontSize: '1rem', marginBottom: '1.5rem' }}>
                  This is proudly presented to
                </p>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '1rem 0', fontFamily: 'serif', color: '#111' }}>
                  {selectedCert.learnerName || user?.firstName || 'Learner'}
                </h2>
                <p style={{ color: '#666', fontStyle: 'italic', fontSize: '1rem', margin: '1rem 0' }}>
                  for successfully completing the course
                </p>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '1rem 0', color: '#1a1a2e' }}>
                  {selectedCert.courseTitle}
                </h3>
                <p style={{ color: '#666', fontSize: '0.95rem', marginTop: '1.5rem' }}>
                  Grade achieved: <strong>{selectedCert.grade || 'A'}</strong> (Score: {selectedCert.score || 100}%)
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '3.5rem' }}>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ borderBottom: '1px solid #ddd', width: '180px', paddingBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>SmartLearn Admin</p>
                    <span style={{ fontSize: '0.75rem', color: '#888' }}>Platform Representative</span>
                  </div>
                  <div>
                    {/* Visual Seal */}
                    <div style={{
                      width: '80px', height: '80px', borderRadius: '50%',
                      background: 'radial-gradient(circle, #fbbf24 60%, #f59e0b 100%)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(245,158,11,0.3)', color: '#fff',
                      fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase',
                      border: '4px dashed #fff', letterSpacing: '0.5px'
                    }}>
                      Verified
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ borderBottom: '1px solid #ddd', width: '180px', paddingBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
                      {new Date(selectedCert.issuedAt).toLocaleDateString()}
                    </p>
                    <span style={{ fontSize: '0.75rem', color: '#888' }}>Date of Issue</span>
                  </div>
                </div>
                <div style={{ marginTop: '2.5rem', fontSize: '0.75rem', color: '#888', fontFamily: 'monospace' }}>
                  Verification Code: {selectedCert.certificateNumber}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS style block to handle printing cleanly */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-print-area, .certificate-print-area * {
            visibility: visible;
          }
          .certificate-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 2rem;
            box-shadow: none;
            border: 10px double #c084fc;
          }
          .no-print {
            display: none !important;
          }
        }
      `}} />
    </div>
  );
}

export default function CertificatesPage() {
  return (
    <ProtectedRoute>
      <CertificatesContent />
    </ProtectedRoute>
  );
}
