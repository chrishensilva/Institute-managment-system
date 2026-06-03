/**
 * Fees.jsx
 * 
 * Monthly fee tracking page. Shows all students for a selected month/year
 * with clear Paid/Pending visual indicators. Allows marking individual
 * students as Paid or reverting to Pending.
 */

import React, { useState, useEffect, useCallback } from 'react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Fees() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Load fee data for the selected month
  const loadFees = useCallback(async () => {
    setLoading(true);
    try {
      const [feesRes, studentsRes] = await Promise.all([
        window.api.fees.getByMonth(month, year),
        window.api.students.getAll(),
      ]);

      const paymentMap = {};
      if (feesRes.success) {
        feesRes.data.forEach((p) => {
          paymentMap[p.student_id] = p;
        });
      }

      // Merge students with their payment status
      const allStudents = studentsRes.success ? studentsRes.data : [];
      const merged = allStudents.map((s) => ({
        ...s,
        payment_status: paymentMap[s.student_id]?.status || 'Pending',
        paid_at: paymentMap[s.student_id]?.paid_at || null,
      }));

      setStudents(allStudents);
      setPayments(merged);
    } catch (err) {
      console.error('Load fees error:', err);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    loadFees();
  }, [loadFees]);

  // Mark student as paid
  async function handleMarkPaid(studentId) {
    try {
      await window.api.fees.markPaid(studentId, month, year);
      await loadFees();
    } catch (err) {
      console.error('Mark paid error:', err);
    }
  }

  // Revert student to pending
  async function handleMarkPending(studentId) {
    try {
      await window.api.fees.markPending(studentId, month, year);
      await loadFees();
    } catch (err) {
      console.error('Mark pending error:', err);
    }
  }

  // Filter by search
  const filteredPayments = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.student_id?.toLowerCase().includes(q) ||
      p.class?.toLowerCase().includes(q)
    );
  });

  // Summary counts
  const paidCount = payments.filter((p) => p.payment_status === 'Paid').length;
  const pendingCount = payments.length - paidCount;

  // Generate year options
  const yearOptions = [];
  for (let y = now.getFullYear() - 2; y <= now.getFullYear() + 1; y++) {
    yearOptions.push(y);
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Fee Tracking</h1>
        <p className="text-sm text-surface-500 mt-1">
          Monitor monthly tuition fee payments. Select a month to view and update payment statuses.
        </p>
      </div>

      {/* Month/Year Selector + Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <select
            id="fee-month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-4 py-2 text-sm font-medium border border-surface-200 rounded-lg bg-white text-surface-800"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={idx} value={idx + 1}>{name}</option>
            ))}
          </select>
          <select
            id="fee-year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-4 py-2 text-sm font-medium border border-surface-200 rounded-lg bg-white text-surface-800"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Summary Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs font-semibold text-green-700">{paidCount} Paid</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-xs font-semibold text-amber-700">{pendingCount} Pending</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-card border border-surface-100 overflow-hidden">
        {/* Search */}
        <div className="px-5 py-4 border-b border-surface-100">
          <div className="relative w-72">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="fee-search"
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-surface-200 rounded-lg bg-surface-50 text-surface-800 placeholder-surface-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-100">
                <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Student</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">ID</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Class</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-50">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-surface-400">
                    <svg className="w-10 h-10 mx-auto mb-3 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <p className="text-sm">No students found for {MONTH_NAMES[month - 1]} {year}.</p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((row) => (
                  <tr key={row.student_id} className="table-row-hover">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold">
                          {row.name ? row.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <span className="font-medium text-surface-800">{row.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs text-surface-500">{row.student_id}</span>
                    </td>
                    <td className="px-5 py-3.5 text-surface-600">{row.class || '—'}</td>
                    <td className="px-5 py-3.5">
                      {row.payment_status === 'Paid' ? (
                        <span className="badge-paid text-xs font-semibold px-2.5 py-1 rounded-full">
                          ✓ Paid
                        </span>
                      ) : (
                        <span className="badge-pending text-xs font-semibold px-2.5 py-1 rounded-full">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.payment_status === 'Paid' ? (
                        <button
                          onClick={() => handleMarkPending(row.student_id)}
                          className="text-xs font-medium text-surface-400 hover:text-amber-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-amber-50"
                        >
                          Revert
                        </button>
                      ) : (
                        <button
                          onClick={() => handleMarkPaid(row.student_id)}
                          className="btn-lift text-xs font-medium text-white bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-surface-100 bg-surface-50">
          <p className="text-xs text-surface-400">
            {MONTH_NAMES[month - 1]} {year} &middot; {filteredPayments.length} of {payments.length} students shown
          </p>
        </div>
      </div>
    </div>
  );
}
