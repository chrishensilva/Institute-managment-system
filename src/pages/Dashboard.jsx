/**
 * Dashboard.jsx
 * 
 * Main dashboard page displaying summary statistics (total students, teachers,
 * today's attendance, pending fees) and a recent attendance activity feed.
 * All stat cards are animated with GSAP stagger effects.
 */

import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    todayAttendance: 0,
    pendingFees: 0,
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load dashboard data on mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const [studentsRes, teachersRes, attendanceRes, feesRes, todayRes] = await Promise.all([
        window.api.students.getCount(),
        window.api.teachers.getCount(),
        window.api.attendance.getTodayCount(),
        window.api.fees.getPendingCount(),
        window.api.attendance.getToday(),
      ]);

      setStats({
        students: studentsRes.success ? studentsRes.data : 0,
        teachers: teachersRes.success ? teachersRes.data : 0,
        todayAttendance: attendanceRes.success ? attendanceRes.data : 0,
        pendingFees: feesRes.success ? feesRes.data : 0,
      });

      if (todayRes.success) {
        setRecentAttendance(todayRes.data.slice(0, 10));
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }

  // Format timestamp for display
  function formatTime(timestamp) {
    if (!timestamp) return '';
    const date = new Date(timestamp + 'Z');
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Dashboard</h1>
        <p className="text-sm text-surface-500 mt-1">
          Welcome back. Here&apos;s an overview of today&apos;s activity.
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          label="Total Students"
          value={stats.students}
          gradient="stat-gradient-blue"
          delay={0.05}
          iconBg="bg-brand-50"
          icon={
            <svg className="w-5 h-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
        />
        <StatCard
          label="Total Teachers"
          value={stats.teachers}
          gradient="stat-gradient-purple"
          delay={0.1}
          iconBg="bg-purple-50"
          icon={
            <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
            </svg>
          }
        />
        <StatCard
          label="Today's Attendance"
          value={stats.todayAttendance}
          gradient="stat-gradient-green"
          delay={0.15}
          iconBg="bg-green-50"
          icon={
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Pending Fees"
          value={stats.pendingFees}
          gradient="stat-gradient-amber"
          delay={0.2}
          iconBg="bg-amber-50"
          icon={
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-card border border-surface-100">
        <div className="px-6 py-4 border-b border-surface-100">
          <h2 className="text-base font-semibold text-surface-900">Today&apos;s Attendance Log</h2>
          <p className="text-xs text-surface-400 mt-0.5">Most recent check-ins for today</p>
        </div>
        <div className="divide-y divide-surface-50">
          {recentAttendance.length === 0 ? (
            <div className="px-6 py-12 text-center text-surface-400">
              <svg className="w-10 h-10 mx-auto mb-3 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm">No attendance records yet today.</p>
              <p className="text-xs mt-1">Head to the Attendance page to start marking.</p>
            </div>
          ) : (
            recentAttendance.map((record, idx) => (
              <div key={record.attendance_id || idx} className="flex items-center justify-between px-6 py-3 table-row-hover">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-surface-800">{record.student_name}</p>
                    <p className="text-xs text-surface-400">{record.student_id} &middot; {record.class || 'No class'}</p>
                  </div>
                </div>
                <span className="text-xs text-surface-400 font-medium">{formatTime(record.timestamp)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
