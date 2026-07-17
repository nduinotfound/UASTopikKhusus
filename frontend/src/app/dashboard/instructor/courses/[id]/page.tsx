'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../../lib/api';
import type { Course, Module, Lesson } from '../../../../../types';

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const CATEGORIES = ['programming', 'design', 'business', 'data-science', 'marketing', 'language', 'other'];

export default function EditCoursePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'modules'>('info');

  // module/lesson state
  const [modules, setModules] = useState<Module[]>([]);
  const [addingModule, setAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);
  const [newLesson, setNewLesson] = useState({ title: '', content: '', videoUrl: '', duration: '' });

  const [form, setForm] = useState({
    title: '', shortDescription: '', description: '',
    category: 'programming', level: 'beginner', language: 'Indonesian',
    price: '0', thumbnail: '', tags: '', requirements: '', learningOutcomes: '',
  });

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const data = await api.get<Course>(`/courses/${id}`, { noAuth: true });
        setCourse(data);
        setForm({
          title: data.title || '',
          shortDescription: data.shortDescription || '',
          description: data.description || '',
          category: data.category || 'programming',
          level: data.level || 'beginner',
          language: data.language || 'Indonesian',
          price: String(data.price || 0),
          thumbnail: data.thumbnail || '',
          tags: (data.tags || []).join(', '),
          requirements: (data.requirements || []).join('\n'),
          learningOutcomes: (data.learningOutcomes || []).join('\n'),
        });
        setModules(data.modules || []);
      } catch { setError('Course not found'); }
      finally { setLoading(false); }
    };
    fetchCourse();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (statusOverride?: string) => {
    setSaving(true); setError(''); setSuccessMsg('');
    try {
      const payload: any = {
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
      };
      if (statusOverride) payload.status = statusOverride;
      const updated = await api.put<Course>(`/courses/${id}`, payload);
      setCourse(updated);
      if (statusOverride) {
        setSuccessMsg(`Course ${statusOverride === 'published' ? 'published' : 'unpublished'} successfully!`);
      } else {
        setSuccessMsg('Changes saved successfully!');
      }
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) { setError(err.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      const mod = await api.post<Module>(`/courses/${id}/modules`, {
        title: newModuleTitle,
        order: modules.length + 1,
      });
      setModules(prev => [...prev, mod]);
      setNewModuleTitle('');
      setAddingModule(false);
    } catch (err: any) { setError(err.message || 'Failed to add module'); }
  };

  const handleAddLesson = async (moduleId: string) => {
    if (!newLesson.title.trim()) return;
    try {
      const lesson = await api.post<Lesson>(`/courses/modules/${moduleId}/lessons`, {
        title: newLesson.title,
        content: newLesson.content,
        videoUrl: newLesson.videoUrl,
        duration: newLesson.duration,
        order: (modules.find(m => m.id === moduleId)?.lessons?.length || 0) + 1,
      });
      setModules(prev => prev.map(m =>
        m.id === moduleId ? { ...m, lessons: [...(m.lessons || []), lesson] } : m
      ));
      setNewLesson({ title: '', content: '', videoUrl: '', duration: '' });
      setAddingLessonTo(null);
    } catch (err: any) { setError(err.message || 'Failed to add lesson'); }
  };

  if (loading) return (
    <div className="page-container page-loading">
      <div className="spinner" /><p>Loading course...</p>
    </div>
  );
  if (!course) return (
    <div className="page-container">
      <div className="alert alert-error">Course not found.</div>
      <Link href="/dashboard/instructor/courses" className="btn btn-secondary" style={{ marginTop: '1rem' }}>← Back</Link>
    </div>
  );

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link href="/dashboard/instructor/courses" className="back-link">← My Courses</Link>
      </div>

      <div className="instructor-hero">
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>{course.title}</h1>
          <span className={`status-badge status-${course.status}`} style={{ marginTop: '0.5rem', display: 'inline-block' }}>
            {course.status}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => handleSave()} disabled={saving}>
            {saving ? 'Saving...' : '💾 Save'}
          </button>
          {course.status !== 'published' ? (
            <button className="btn btn-green btn-sm" onClick={() => handleSave('published')} disabled={saving}>
              🚀 Publish
            </button>
          ) : (
            <button className="btn btn-amber btn-sm" onClick={() => handleSave('draft')} disabled={saving}>
              📦 Unpublish
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
      {successMsg && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{successMsg}</div>}

      {/* Tabs */}
      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>
          📝 Course Info
        </button>
        <button className={`tab-btn ${activeTab === 'modules' ? 'active' : ''}`} onClick={() => setActiveTab('modules')}>
          📂 Modules & Lessons ({modules.length})
        </button>
      </div>

      {/* INFO TAB */}
      {activeTab === 'info' && (
        <div className="form-grid">
          <div className="form-col">
            <div className="form-card">
              <h2 className="form-card-title">📝 Basic Info</h2>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input name="title" value={form.title} onChange={handleChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Short Description</label>
                <input name="shortDescription" value={form.shortDescription} onChange={handleChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Full Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="form-textarea" rows={5} />
              </div>
              <div className="form-group">
                <label className="form-label">Thumbnail URL</label>
                <input name="thumbnail" value={form.thumbnail} onChange={handleChange} className="form-input" />
              </div>
            </div>
            <div className="form-card">
              <h2 className="form-card-title">📋 Requirements & Outcomes</h2>
              <div className="form-group">
                <label className="form-label">Requirements (one per line)</label>
                <textarea name="requirements" value={form.requirements} onChange={handleChange} className="form-textarea" rows={4} />
              </div>
              <div className="form-group">
                <label className="form-label">Learning Outcomes (one per line)</label>
                <textarea name="learningOutcomes" value={form.learningOutcomes} onChange={handleChange} className="form-textarea" rows={4} />
              </div>
            </div>
          </div>
          <div className="form-col">
            <div className="form-card">
              <h2 className="form-card-title">⚙️ Settings</h2>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="form-input">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Level</label>
                <select name="level" value={form.level} onChange={handleChange} className="form-input">
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Language</label>
                <input name="language" value={form.language} onChange={handleChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Price (USD)</label>
                <div className="price-input-wrapper">
                  <span className="price-prefix">$</span>
                  <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className="form-input price-input" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input name="tags" value={form.tags} onChange={handleChange} className="form-input" />
              </div>
            </div>
            <div className="form-card">
              <h2 className="form-card-title">📊 Stats</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Enrollments', value: course.enrollmentCount },
                  { label: 'Rating', value: `★ ${course.rating || '0.0'}` },
                  { label: 'Reviews', value: course.reviewCount },
                  { label: 'Modules', value: modules.length },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--bg-surface)', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{s.value}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULES TAB */}
      {activeTab === 'modules' && (
        <div style={{ maxWidth: '800px' }}>
          {modules.length === 0 && !addingModule && (
            <div className="empty-state" style={{ minHeight: '200px' }}>
              <div className="empty-state-icon">📂</div>
              <h3>No modules yet</h3>
              <p>Add modules to structure your course content</p>
            </div>
          )}

          {modules.map((mod, idx) => (
            <div key={mod.id} className="module-card">
              <div className="module-header">
                <span className="module-number">Module {idx + 1}</span>
                <h3 className="module-title">{mod.title}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {(mod.lessons || []).length} lessons
                </span>
              </div>

              <div className="lesson-list">
                {(mod.lessons || []).map((lesson, li) => (
                  <div key={lesson.id} className="lesson-item">
                    <span className="lesson-num">{li + 1}</span>
                    <span className="lesson-title">{lesson.title}</span>
                    {lesson.videoUrl && <span style={{ fontSize: '0.75rem', color: 'var(--accent-blue)' }}>▶ Video</span>}
                    {lesson.duration && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lesson.duration}</span>}
                  </div>
                ))}

                {addingLessonTo === mod.id ? (
                  <div className="add-lesson-form">
                    <input
                      className="form-input"
                      placeholder="Lesson title *"
                      value={newLesson.title}
                      onChange={e => setNewLesson(p => ({ ...p, title: e.target.value }))}
                    />
                    <input
                      className="form-input"
                      placeholder="Video URL (optional)"
                      value={newLesson.videoUrl}
                      onChange={e => setNewLesson(p => ({ ...p, videoUrl: e.target.value }))}
                    />
                    <input
                      className="form-input"
                      placeholder="Duration (e.g. 10:30)"
                      value={newLesson.duration}
                      onChange={e => setNewLesson(p => ({ ...p, duration: e.target.value }))}
                    />
                    <textarea
                      className="form-textarea"
                      placeholder="Lesson content / notes (optional)"
                      rows={3}
                      value={newLesson.content}
                      onChange={e => setNewLesson(p => ({ ...p, content: e.target.value }))}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => handleAddLesson(mod.id)}>Add Lesson</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setAddingLessonTo(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button className="add-lesson-btn" onClick={() => setAddingLessonTo(mod.id)}>
                    ＋ Add Lesson
                  </button>
                )}
              </div>
            </div>
          ))}

          {addingModule ? (
            <div className="form-card" style={{ marginTop: '1rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>New Module</h3>
              <div className="form-group">
                <input
                  className="form-input"
                  placeholder="Module title"
                  value={newModuleTitle}
                  onChange={e => setNewModuleTitle(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary btn-sm" onClick={handleAddModule}>Add Module</button>
                <button className="btn btn-secondary btn-sm" onClick={() => { setAddingModule(false); setNewModuleTitle(''); }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-secondary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setAddingModule(true)}>
              ＋ Add Module
            </button>
          )}
        </div>
      )}
    </div>
  );
}
