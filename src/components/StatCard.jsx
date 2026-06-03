/**
 * StatCard.jsx
 * 
 * Reusable statistic card component for the dashboard.
 * Displays a metric value, label, and an optional icon.
 * Features GSAP entrance animations and hover effects.
 */

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';

/**
 * @param {Object} props
 * @param {string} props.label - The metric label (e.g. "Total Students")
 * @param {string|number} props.value - The metric value
 * @param {string} props.gradient - CSS class for the left border gradient
 * @param {React.ReactNode} props.icon - SVG icon element
 * @param {string} props.iconBg - Background class for the icon container
 * @param {number} props.delay - GSAP animation delay (stagger)
 */
export default function StatCard({ label, value, gradient, icon, iconBg, delay = 0 }) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 20, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          delay: delay,
          ease: 'power3.out',
        }
      );
    }
  }, [delay]);

  return (
    <div
      ref={cardRef}
      className={`bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-shadow duration-300 ${gradient}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-surface-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-surface-900 tracking-tight">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
