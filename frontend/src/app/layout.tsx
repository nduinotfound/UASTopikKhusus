import { ReactNode } from 'react';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata = {
  title: 'SmartLearn | Master the Future',
  description: 'A modern microservices-based e-learning platform with courses, assessments, certifications, and analytics.',
  keywords: 'e-learning, LMS, online courses, microservices, NestJS, Next.js',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar />
        <div className="main-content">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  )
}
