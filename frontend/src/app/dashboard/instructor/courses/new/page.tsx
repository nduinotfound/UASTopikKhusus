'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../../lib/api';

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const CATEGORIES = ['programming', 'design', 'business', 'data-science', 'marketing', 'language', 'other'];

export default function NewCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: 'programming',
    level: 'beginner',
    language: 'Indonesian',
    price: '0',
    thumbnail: '',
    tags: '',
    requirements: '',
    learningOutcomes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent, publishAfter = false) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      setError('Title and description are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        level: form.level,
        language: form.language,
        price: parseFloat(form.price) || 0,
        thumbnail: form.thumbnail || undefined,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        requirements: form.requirements ? form.requirements.split('\n').map(t => t.trim()).filter(Boolean) : [],
        learningOutcomes: form.learningOutcomes ? form.learningOutcomes.split('\n').map(t => t.trim()).filter(Boolean) : [],
        status: publishAfter ? 'published' : 'draft',
      };

      const course = await api.post<any>('/courses', payload);
      setSuccess(`Course "${form.title}" ${publishAfter ? 'published' : 'saved as draft'} successfully!`);
      setTimeout(() => {
        router.push(`/dashboard/instructor/courses/${course.id}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/dashboard/instructor/courses" className="back-link">← Back to My Courses</Link>
      </div>
      <div className="form-page-header">
        <h1>Create New Course</h1>
        <p>Fill in the details below to create your course. You can save as draft and publish later.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={(e) => handleSubmit(e, false)}>
        <div className="form-grid">
          {/* Left Column */}
          <div className="form-col">
            <div className="form-card">
              <h2 className="form-card-title">📝 Course Info</h2>
              <div className="form-group">
                <label className="form-label">Course Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g. Mastering Next.js from Zero"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Short Description</label>
                <input
                  name="shortDescription"
                  value={form.shortDescription}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="One-line catchy summary (shown on course card)"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Full Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className="form-textarea"
                  rows={5}
                  placeholder="Describe what this course covers in detail..."
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Thumbnail URL</label>
                <input
                  name="thumbnail"
                  value={form.thumbnail}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="https://... (optional)"
                />
                {form.thumbnail && (
                  <div style={{ marginTop: '0.75rem', borderRadius: '8px', overflow: 'hidden', maxHeight: '200px' }}>
                    <img src={form.thumbnail} alt="Preview" style={{ width: '100%', objectFit: 'cover' }} onError={e => (e.currentTarget.style.display = 'none')} />
                  </div>
                )}
              </div>
            </div>

            <div className="form-card">
              <h2 className="form-card-title">📋 Requirements & Outcomes</h2>
              <div className="form-group">
                <label className="form-label">Requirements (one per line)</label>
                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  className="form-textarea"
                  rows={4}
                  placeholder="Basic JavaScript knowledge&#10;Node.js installed&#10;Curiosity to learn"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Learning Outcomes (one per line)</label>
                <textarea
                  name="learningOutcomes"
                  value={form.learningOutcomes}
                  onChange={handleChange}
                  className="form-textarea"
                  rows={4}
                  placeholder="Build full-stack apps&#10;Deploy to production&#10;Understand microservices"
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="form-col">
            <div className="form-card">
              <h2 className="form-card-title">⚙️ Course Settings</h2>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="form-input">
                  {CATEGORIES.map(c => (
                    <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Level</label>
                <select name="level" value={form.level} onChange={handleChange} className="form-input">
                  {LEVELS.map(l => (
                    <option key={l} value={l} style={{ textTransform: 'capitalize' }}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Language</label>
                <input
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Indonesian"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Price (USD)</label>
                <div className="price-input-wrapper">
                  <span className="price-prefix">$</span>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    className="form-input price-input"
                    placeholder="0 for free"
                  />
                </div>
                {parseFloat(form.price) === 0 && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-green)' }}>This course will be FREE 🎉</span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input
                  name="tags"
                  value={form.tags}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="react, typescript, frontend"
                />
              </div>
            </div>

            <div className="form-card">
              <h2 className="form-card-title">🚀 Publish</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Save as draft to continue editing, or publish immediately to make it visible to learners.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
                <button type="submit" className="btn btn-secondary btn-block" disabled={loading}>
                  {loading ? 'Saving...' : '💾 Save as Draft'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  disabled={loading}
                  onClick={(e) => handleSubmit(e as any, true)}
                >
                  {loading ? 'Publishing...' : '🚀 Publish Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
