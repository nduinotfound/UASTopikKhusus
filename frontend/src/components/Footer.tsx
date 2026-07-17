import Link from 'next/link';

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-brand">
          <span className="logo">SmartLearn</span>
          <p>A modern microservices-based Learning Management System built with NestJS, Next.js, PostgreSQL, Redis, and RabbitMQ.</p>
        </div>
        <div className="footer-links-grid">
          <div className="footer-col">
            <h4>Platform</h4>
            <Link href="/courses">Courses</Link>
            <Link href="/certificates/verify">Verify Certificate</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link href="/login">Login</Link>
            <Link href="/register">Sign Up</Link>
            <Link href="/dashboard">Dashboard</Link>
          </div>
          <div className="footer-col">
            <h4>Resources</h4>
            <a href="http://localhost:4000/api/docs" target="_blank" rel="noopener noreferrer">API Docs</a>
            <a href="http://localhost:15672" target="_blank" rel="noopener noreferrer">RabbitMQ</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} SmartLearn. Built with ❤️ by Aulia Randu Arini — 2311081007 RPL 3C</p>
      </div>
    </footer>
  );
}
