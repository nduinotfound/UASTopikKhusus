'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '../../../lib/api';
import type { CertificateVerification } from '../../../types';
import Link from 'next/link';

function CertificateVerificationContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CertificateVerification | null>(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (verificationCode: string) => {
    if (!verificationCode.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);
    setSearched(true);

    try {
      const res = await api.get<CertificateVerification>(
        `/certificates/verify/${verificationCode.trim()}`,
        { noAuth: true }
      );
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Verification request failed. Check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      handleVerify(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(code);
  };

  return (
    <div className="page-container" style={{ maxWidth: '680px', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>🔒 Certificate Verification</h1>
        <p>Enter a certificate code to verify the authenticity and status of credentials</p>
      </div>

      <div className="card card-flat" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
          <div style={{ flex: 1 }}>
            <input
              type="text"
              className="form-input"
              style={{ padding: '1rem', fontSize: '1.05rem' }}
              placeholder="e.g. CERT-XXXX-XXXX-XXXX"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0 2rem', fontSize: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="page-loading" style={{ minHeight: '20vh' }}>
          <div className="spinner"></div>
          <p>Querying certificate database & cache...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>System Error</h4>
          <p>{error}</p>
        </div>
      )}

      {searched && !loading && !error && result && (
        <div>
          {result.valid && result.certificate ? (
            <div className="card card-cert card-flat" style={{ border: '2px solid #10b981', background: 'rgba(16, 185, 129, 0.04)', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
              {/* Decorative verified watermark / stamp */}
              <div style={{
                position: 'absolute', right: '-15px', top: '-15px', width: '120px', height: '120px',
                borderRadius: '50%', border: '8px double rgba(16, 185, 129, 0.15)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', transform: 'rotate(20deg)',
                color: 'rgba(16, 185, 129, 0.15)', fontWeight: 900, fontSize: '1.1rem', textTransform: 'uppercase'
              }}>
                Valid
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '1.75rem' }}>✅</span>
                <div>
                  <h3 style={{ margin: 0, color: '#34d399', fontSize: '1.4rem', fontWeight: 700 }}>Credential Verified</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Source: {result.source === 'cache' ? 'Redis Session Cache (Verified)' : 'PostgreSQL Database'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', fontSize: '0.95rem' }}>
                <div>
                  <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Course Title</span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{result.certificate.courseTitle}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Recipient Name</span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{result.certificate.learnerName}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Certificate ID</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{result.certificate.certificateNumber}</span>
                </div>
                <div>
                  <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date of Issue</span>
                  <strong>{new Date(result.certificate.issuedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </div>
                {result.certificate.grade && (
                  <div>
                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Grade</span>
                    <strong>{result.certificate.grade}</strong>
                  </div>
                )}
                {result.certificate.score !== undefined && (
                  <div>
                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quiz Score</span>
                    <strong>{result.certificate.score}%</strong>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card card-flat" style={{ border: '2px solid #ef4444', background: 'rgba(239, 68, 68, 0.04)', padding: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '1.75rem' }}>❌</span>
                <div>
                  <h3 style={{ margin: 0, color: '#f87171', fontSize: '1.4rem', fontWeight: 700 }}>Invalid Certificate</h3>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    This credential code does not match any certificate issued by SmartLearn, or it has been revoked.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CertificateVerificationPage() {
  return (
    <Suspense fallback={
      <div className="page-container" style={{ maxWidth: '680px', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div className="spinner"></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading verification portal...</p>
      </div>
    }>
      <CertificateVerificationContent />
    </Suspense>
  );
}
