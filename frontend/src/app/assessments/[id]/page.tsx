'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '../../../components/ProtectedRoute';
import api from '../../../lib/api';
import { getUser } from '../../../lib/auth';
import type { Assessment, Question } from '../../../types';

type QuizState = 'loading' | 'ready' | 'taking' | 'submitting' | 'result';

interface QuizResult {
  score: number;
  passed: boolean;
  grade: string;
  totalPoints: number;
  earnedPoints: number;
}

function QuizContent() {
  const params = useParams();
  const router = useRouter();
  const assessmentId = params.id as string;
  const user = getUser();

  const [quiz, setQuiz] = useState<Assessment | null>(null);
  const [state, setState] = useState<QuizState>('loading');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await api.get<Assessment>(`/assessments/${assessmentId}`);
        setQuiz(data);
        setTimeLeft((data.duration || 30) * 60);
        setState('ready');
      } catch {
        setError('Failed to load quiz. Please try again.');
        setState('ready');
      }
    };
    fetchQuiz();
  }, [assessmentId]);

  const submitQuiz = useCallback(async (finalAnswers: Record<string, string>) => {
    setState('submitting');
    try {
      const payload = {
        learnerId: user?.id,
        answers: finalAnswers,
      };
      const res = await api.post(`/assessments/${assessmentId}/submit`, payload);
      setResult({
        score: res.score ?? 0,
        passed: res.passed ?? res.status === 'passed',
        grade: res.grade ?? (res.passed ? 'Pass' : 'Fail'),
        totalPoints: res.totalPoints ?? 100,
        earnedPoints: res.earnedPoints ?? res.score ?? 0,
      });
      setState('result');
    } catch {
      setError('Submission failed. Please try again.');
      setState('taking');
    }
  }, [assessmentId, user?.id]);

  // Timer countdown
  useEffect(() => {
    if (state !== 'taking') return;
    if (timeLeft <= 0) {
      submitQuiz(answers);
      return;
    }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [state, timeLeft, answers, submitQuiz]);

  const startQuiz = () => setState('taking');

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerPct = quiz ? (timeLeft / ((quiz.duration || 30) * 60)) * 100 : 100;
  const timerColor = timerPct > 50 ? '#34d399' : timerPct > 20 ? '#fbbf24' : '#f87171';
  const answered = Object.keys(answers).length;
  const total = quiz?.questions?.length || 0;

  if (state === 'loading') {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Loading quiz...</p>
      </div>
    );
  }

  if (error && state !== 'taking') {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon">❌</div>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button className="btn btn-primary btn-sm" onClick={() => router.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  // ── Result Screen ──
  if (state === 'result' && result) {
    return (
      <div className="quiz-result-page">
        <div className="quiz-result-card">
          <div className={`result-icon ${result.passed ? 'result-pass' : 'result-fail'}`}>
            {result.passed ? '🏆' : '😔'}
          </div>
          <h1>{result.passed ? 'Congratulations! You Passed!' : 'Not Quite There Yet'}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            {result.passed
              ? 'Your certificate is being generated. Check your dashboard!'
              : `You need ${quiz?.passingScore}% to pass. Keep practicing!`}
          </p>

          <div className="result-score-ring">
            <svg viewBox="0 0 120 120" width="160" height="160">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke={result.passed ? '#34d399' : '#f87171'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - result.score / 100)}`}
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 1.5s ease' }}
              />
            </svg>
            <div className="result-score-text">
              <span className="result-score-num">{result.score}%</span>
              <span className="result-score-label">Score</span>
            </div>
          </div>

          <div className="result-details">
            <div className="result-detail-item">
              <span>Grade</span>
              <strong>{result.grade}</strong>
            </div>
            <div className="result-detail-item">
              <span>Passing Score</span>
              <strong>{quiz?.passingScore}%</strong>
            </div>
            <div className="result-detail-item">
              <span>Status</span>
              <strong style={{ color: result.passed ? '#34d399' : '#f87171' }}>
                {result.passed ? 'PASSED ✓' : 'FAILED ✗'}
              </strong>
            </div>
          </div>

          <div className="result-actions">
            <button className="btn btn-secondary" onClick={() => router.push('/dashboard')}>
              Go to Dashboard
            </button>
            {result.passed && (
              <button className="btn btn-primary" onClick={() => router.push('/certificates')}>
                View Certificate 🏆
              </button>
            )}
            {!result.passed && (
              <button className="btn btn-primary" onClick={() => {
                setAnswers({});
                setState('ready');
              }}>
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Ready / Intro Screen ──
  if (state === 'ready') {
    return (
      <div className="quiz-intro-page">
        <div className="quiz-intro-card">
          <div className="quiz-intro-icon">📝</div>
          <h1>{quiz?.title || 'Quiz'}</h1>
          {quiz?.description && (
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              {quiz.description}
            </p>
          )}
          <div className="quiz-info-grid">
            <div className="quiz-info-item">
              <span className="quiz-info-icon">⏱️</span>
              <span>{quiz?.duration || 30} minutes</span>
            </div>
            <div className="quiz-info-item">
              <span className="quiz-info-icon">❓</span>
              <span>{quiz?.questions?.length || 0} questions</span>
            </div>
            <div className="quiz-info-item">
              <span className="quiz-info-icon">🎯</span>
              <span>Pass: {quiz?.passingScore}%</span>
            </div>
            <div className="quiz-info-item">
              <span className="quiz-info-icon">🔒</span>
              <span>Auto-submit on timeout</span>
            </div>
          </div>
          <div className="quiz-warning">
            ⚠️ Once started, the timer cannot be paused. Make sure you have enough time!
          </div>
          <button className="btn btn-primary btn-block" style={{ fontSize: '1.1rem', padding: '0.9rem' }} onClick={startQuiz}>
            Start Quiz →
          </button>
        </div>
      </div>
    );
  }

  // ── Taking Screen ──
  return (
    <div className="quiz-page">
      {/* Header / Timer Bar */}
      <div className="quiz-header">
        <div className="quiz-header-left">
          <h2 className="quiz-title">{quiz?.title}</h2>
          <span className="quiz-progress-text">{answered}/{total} answered</span>
        </div>
        <div className="quiz-timer" style={{ color: timerColor }}>
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
            <circle
              cx="24" cy="24" r="20" fill="none"
              stroke={timerColor} strokeWidth="4" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 20}`}
              strokeDashoffset={`${2 * Math.PI * 20 * (1 - timerPct / 100)}`}
              transform="rotate(-90 24 24)"
            />
          </svg>
          <span className="quiz-timer-text">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Questions */}
      <div className="quiz-body">
        <div className="questions-list">
          {quiz?.questions?.map((q: Question, idx: number) => (
            <div key={q.id} className={`question-card ${answers[q.id] ? 'question-answered' : ''}`}>
              <div className="question-header">
                <span className="question-num">Q{idx + 1}</span>
                <span className="question-points">{q.points} pts</span>
              </div>
              <p className="question-text">{q.text}</p>

              {q.type === 'multiple_choice' && q.options && (
                <div className="options-list">
                  {q.options.map((opt, i) => (
                    <label key={i} className={`option-label ${answers[q.id] === opt ? 'option-selected' : ''}`}>
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleAnswer(q.id, opt)}
                        className="option-radio"
                      />
                      <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                      <span className="option-text">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === 'true_false' && (
                <div className="options-list">
                  {['True', 'False'].map((opt) => (
                    <label key={opt} className={`option-label ${answers[q.id] === opt ? 'option-selected' : ''}`}>
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleAnswer(q.id, opt)}
                        className="option-radio"
                      />
                      <span className="option-letter">{opt === 'True' ? 'T' : 'F'}</span>
                      <span className="option-text">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === 'short_answer' && (
                <textarea
                  className="short-answer-input"
                  placeholder="Type your answer here..."
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswer(q.id, e.target.value)}
                  rows={3}
                />
              )}
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="quiz-submit-section">
          {error && <p style={{ color: '#f87171', marginBottom: '1rem' }}>{error}</p>}
          <div className="quiz-submit-info">
            <span>{answered} of {total} questions answered</span>
            {answered < total && (
              <span style={{ color: '#fbbf24' }}>⚠️ {total - answered} unanswered</span>
            )}
          </div>
          <button
            className="btn btn-primary btn-block"
            style={{ fontSize: '1.05rem', padding: '0.85rem' }}
            disabled={state === 'submitting'}
            onClick={() => submitQuiz(answers)}
          >
            {state === 'submitting' ? 'Submitting...' : `Submit Quiz (${answered}/${total} answered)`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <ProtectedRoute>
      <QuizContent />
    </ProtectedRoute>
  );
}
