/**
 * Reports.jsx
 * 
 * Data export page. Provides export buttons for Students, Teachers,
 * Attendance, and Payments data in both CSV and Excel (.xlsx) formats.
 * Includes date range filters for attendance and month/year selectors
 * for payments.
 */

import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Reports() {
  const now = new Date();
  const [exportStatus, setExportStatus] = useState(null); // {type, message}
  const [exporting, setExporting] = useState(null); // which export is in progress

  // Attendance date range
  const [attStartDate, setAttStartDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  );
  const [attEndDate, setAttEndDate] = useState(now.toISOString().split('T')[0]);

  // Payment month/year
  const [payMonth, setPayMonth] = useState(now.getMonth() + 1);
  const [payYear, setPayYear] = useState(now.getFullYear());

  const statusRef = useRef(null);

  // Animate status message
  useEffect(() => {
    if (exportStatus && statusRef.current) {
      gsap.fromTo(
        statusRef.current,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [exportStatus]);

  // Generic export handler
  async function handleExport(type, format, extraArgs = []) {
    const exportKey = `${type}-${format}`;
    setExporting(exportKey);
    setExportStatus(null);

    try {
      let res;
      switch (type) {
        case 'students':
          res = await window.api.export.students(format);
          break;
        case 'teachers':
          res = await window.api.export.teachers(format);
          break;
        case 'attendance':
          res = await window.api.export.attendance(format, ...extraArgs);
          break;
        case 'payments':
          res = await window.api.export.payments(format, ...extraArgs);
          break;
        default:
          return;
      }

      if (res.success) {
        setExportStatus({ type: 'success', message: `Exported successfully to ${res.filePath}` });
      } else {
        setExportStatus({ type: 'error', message: res.error || 'Export failed.' });
      }
    } catch (err) {
      setExportStatus({ type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setExporting(null);
    }
  }

  // Year options
  const yearOptions = [];
  for (let y = now.getFullYear() - 2; y <= now.getFullYear() + 1; y++) {
    yearOptions.push(y);
  }

  // Export card component
  function ExportCard({ title, description, icon, iconBg, children }) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-surface-100 p-6 hover:shadow-card-hover transition-shadow duration-300">
        <div className="flex items-start gap-4 mb-5">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            {icon}
          </div>
          <div>
            <h3 className="text-base font-semibold text-surface-900">{title}</h3>
            <p className="text-xs text-surface-400 mt-0.5">{description}</p>
          </div>
        </div>
        {children}
      </div>
    );
  }

  function ExportButton({ label, format, type, extraArgs, icon }) {
    const exportKey = `${type}-${format}`;
    const isExporting = exporting === exportKey;
    return (
      <button
        onClick={() => handleExport(type, format, extraArgs)}
        disabled={!!exporting}
        className="btn-lift flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-50 text-surface-700 border-surface-200"
      >
        {isExporting ? (
          <div className="w-4 h-4 border-2 border-surface-300 border-t-brand-600 rounded-full animate-spin"></div>
        ) : (
          icon
        )}
        {label}
      </button>
    );
  }

  const csvIcon = (
    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  );
  const xlsxIcon = (
    <svg className="w-4 h-4 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M10.875 12c-.621 0-1.125.504-1.125 1.125M12 12c.621 0 1.125.504 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0-3.75c.621 0 1.125.504 1.125 1.125" />
    </svg>
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Reports &amp; Export</h1>
        <p className="text-sm text-surface-500 mt-1">
          Export your data to CSV or Excel format for external auditing and backup.
        </p>
      </div>

      {/* Status Message */}
      {exportStatus && (
        <div
          ref={statusRef}
          className={`mb-6 px-5 py-3 rounded-xl border text-sm font-medium ${
            exportStatus.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {exportStatus.type === 'success' ? '✓ ' : '✕ '}
          {exportStatus.message}
        </div>
      )}

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Students Export */}
        <ExportCard
          title="Student Records"
          description="Export all enrolled students with their details"
          iconBg="bg-brand-50"
          icon={
            <svg className="w-5 h-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
        >
          <div className="flex gap-2">
            <ExportButton label="CSV" format="csv" type="students" icon={csvIcon} />
            <ExportButton label="Excel" format="xlsx" type="students" icon={xlsxIcon} />
          </div>
        </ExportCard>

        {/* Teachers Export */}
        <ExportCard
          title="Teacher Records"
          description="Export all registered teachers"
          iconBg="bg-purple-50"
          icon={
            <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347" />
            </svg>
          }
        >
          <div className="flex gap-2">
            <ExportButton label="CSV" format="csv" type="teachers" icon={csvIcon} />
            <ExportButton label="Excel" format="xlsx" type="teachers" icon={xlsxIcon} />
          </div>
        </ExportCard>

        {/* Attendance Export */}
        <ExportCard
          title="Attendance Records"
          description="Export attendance logs for a specific date range"
          iconBg="bg-green-50"
          icon={
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-surface-500 mb-1">From</label>
                <input
                  type="date"
                  value={attStartDate}
                  onChange={(e) => setAttStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-surface-500 mb-1">To</label>
                <input
                  type="date"
                  value={attEndDate}
                  onChange={(e) => setAttEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <ExportButton
                label="CSV"
                format="csv"
                type="attendance"
                extraArgs={[attStartDate, attEndDate]}
                icon={csvIcon}
              />
              <ExportButton
                label="Excel"
                format="xlsx"
                type="attendance"
                extraArgs={[attStartDate, attEndDate]}
                icon={xlsxIcon}
              />
            </div>
          </div>
        </ExportCard>

        {/* Payments Export */}
        <ExportCard
          title="Payment Records"
          description="Export fee payment history for a specific month"
          iconBg="bg-amber-50"
          icon={
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75" />
            </svg>
          }
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-surface-500 mb-1">Month</label>
                <select
                  value={payMonth}
                  onChange={(e) => setPayMonth(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800"
                >
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={idx} value={idx + 1}>{name}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-surface-500 mb-1">Year</label>
                <select
                  value={payYear}
                  onChange={(e) => setPayYear(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <ExportButton
                label="CSV"
                format="csv"
                type="payments"
                extraArgs={[payMonth, payYear]}
                icon={csvIcon}
              />
              <ExportButton
                label="Excel"
                format="xlsx"
                type="payments"
                extraArgs={[payMonth, payYear]}
                icon={xlsxIcon}
              />
            </div>
          </div>
        </ExportCard>
      </div>
    </div>
  );
}
