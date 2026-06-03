/**
 * App.jsx
 * 
 * Root application component. Sets up React Router for page navigation
 * and renders the main layout with a sidebar and content area.
 * GSAP-powered page transitions are applied to the content wrapper.
 */

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Attendance from './pages/Attendance';
import Fees from './pages/Fees';
import Reports from './pages/Reports';

/**
 * AnimatedRoutes wraps all routes and applies GSAP enter animations
 * each time the route changes.
 */
function AnimatedRoutes() {
  const location = useLocation();
  const contentRef = useRef(null);

  useEffect(() => {
    // Animate page entrance with GSAP
    if (contentRef.current) {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [location.pathname]);

  return (
    <div ref={contentRef} className="flex-1 overflow-y-auto p-8">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/teachers" element={<Teachers />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/fees" element={<Fees />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </div>
  );
}

/**
 * Main App layout — sidebar on the left, animated routes on the right.
 */
export default function App() {
  return (
    <Router>
      <div className="flex h-screen w-screen bg-surface-50 font-sans">
        <Sidebar />
        <AnimatedRoutes />
      </div>
    </Router>
  );
}
