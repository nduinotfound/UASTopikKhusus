'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/courses/');
        const data = await res.json();
        setCourses(data.data || []);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="badge">✨ Next-Gen E-Learning Platform</div>
        <h1>Master the Future with <span>SmartLearn</span></h1>
        <p>A powerful, microservices-driven education ecosystem designed for performance, scalability, and an unmatched learning experience.</p>
        <a href="#courses" className="btn btn-primary">Browse Courses</a>
      </section>

      <section className="features-section" id="courses">
        <h2 className="section-title">Popular Courses</h2>
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading courses from microservices...</p>
        ) : courses.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No courses found in the database.</p>
        ) : (
          <div className="grid">
            {courses.map((course: any) => (
              <div key={course.id} className="card">
                {course.thumbnail && (
                  <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                    style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1.5rem' }} 
                  />
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="badge" style={{ margin: 0, padding: '0.25rem 0.75rem' }}>{course.level || 'All Levels'}</span>
                  <strong style={{ color: '#34d399', fontSize: '1.25rem' }}>${course.price}</strong>
                </div>
                <h3>{course.title}</h3>
                <p>{course.shortDescription || course.description}</p>
                <div style={{ marginTop: '1.5rem' }}>
                  <button className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>Enroll Now</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="features-section" id="features">
        <h2 className="section-title">Powered by Microservices</h2>
        <div className="grid">
          <div className="card card-course" style={{ cursor: 'pointer' }} onClick={() => alert('Course Service documentation coming soon!')}>
            <div className="icon-wrapper">📚</div>
            <h3>Course Service</h3>
            <p>Manage curriculums, modules, and multimedia content with blazing fast delivery and offline-ready capabilities.</p>
          </div>
          
          <div className="card card-enroll" style={{ cursor: 'pointer' }} onClick={() => alert('Enrollment Service dashboard coming soon!')}>
            <div className="icon-wrapper">🎓</div>
            <h3>Enrollment</h3>
            <p>Seamless student registration, progress tracking, and intelligent cohort management.</p>
          </div>
          
          <div className="card card-assess" style={{ cursor: 'pointer' }} onClick={() => alert('Interactive Assessments demo coming soon!')}>
            <div className="icon-wrapper">✍️</div>
            <h3>Assessments</h3>
            <p>Interactive quizzes, automated grading, and real-time performance analytics for continuous learning.</p>
          </div>

          <div className="card card-cert" style={{ cursor: 'pointer' }} onClick={() => alert('View blockchain-backed certificate example (Coming soon)')}>
            <div className="icon-wrapper">🏆</div>
            <h3>Certificates</h3>
            <p>Verifiable, blockchain-backed digital certificates generated automatically upon course completion.</p>
          </div>

          <div className="card card-pay" style={{ cursor: 'pointer' }} onClick={() => alert('Stripe payment flow coming soon!')}>
            <div className="icon-wrapper">💳</div>
            <h3>Payments</h3>
            <p>Secure, global payment processing with Stripe integration and flexible subscription models.</p>
          </div>

          <div className="card card-notify" style={{ cursor: 'pointer' }} onClick={() => alert('Configure your notification preferences (Coming soon)')}>
            <div className="icon-wrapper">🔔</div>
            <h3>Notifications</h3>
            <p>Real-time alerts, email updates, and push notifications to keep learners engaged and on track.</p>
          </div>
        </div>
      </section>

      <section className="features-section" id="contact" style={{ paddingTop: '2rem' }}>
        <h2 className="section-title">Contact Us</h2>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: 'var(--bg-card)', padding: '3rem', borderRadius: 'var(--border-radius-xl)', border: '1px solid var(--glass-border)' }}>
          <form 
            onSubmit={async (e) => { 
              e.preventDefault(); 
              const form = e.target as HTMLFormElement;
              const name = (form.elements.namedItem('name') as HTMLInputElement).value;
              const email = (form.elements.namedItem('email') as HTMLInputElement).value;
              const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value;

              try {
                const res = await fetch('http://localhost:4000/api/notifications/contact', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ name, email, message })
                });
                
                if (res.ok) {
                  alert('Message sent successfully! Check the backend logs to see the SMTP result.');
                  form.reset();
                } else {
                  alert('Failed to send message.');
                }
              } catch (error) {
                alert('Error connecting to the server.');
              }
            }} 
            style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
          >
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Name</label>
              <input name="name" type="text" required style={{ width: '100%', padding: '1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }} placeholder="Your Name" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Email</label>
              <input name="email" type="email" required style={{ width: '100%', padding: '1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }} placeholder="your@email.com" />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Message</label>
              <textarea name="message" required rows={4} style={{ width: '100%', padding: '1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white', fontFamily: 'inherit' }} placeholder="How can we help?"></textarea>
            </div>
            <button type="submit" className="btn btn-primary">Send Message</button>
          </form>
        </div>
      </section>

      <footer>
        <p>&copy; {new Date().getFullYear()} SmartLearn. Built with Next.js & Microservices.</p>
      </footer>
    </main>
  )
}
