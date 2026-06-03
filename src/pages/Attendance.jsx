/**
 * Attendance.jsx
 * 
 * Class-based weekly attendance interface. Allows selecting a class, month, and year,
 * displaying student enrollment, and marking attendance for Week 1, Week 2, Week 3,
 * and Week 4 of that month. Includes a student ID search bar in the header.
 */

import React, { useState, useEffect, useCallback } from 'react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Attendance() {
  const now = new Date();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [classStudents, setClassStudents] = useState([]);
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [monthLog, setMonthLog] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Load initial data (classes)
  const loadInitialData = useCallback(async () => {
    try {
      const classesRes = await window.api.classes.getAll();
      if (classesRes.success) setClasses(classesRes.data);
    } catch (err) {
      console.error('Load initial data error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load attendance log for selected month/year
  const loadAttendance = useCallback(async () => {
    try {
      const logRes = await window.api.attendance.getByMonth(month, year);
      if (logRes.success) setMonthLog(logRes.data);
    } catch (err) {
      console.error('Error fetching month attendance:', err);
    }
  }, [month, year]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // Load students when a class is selected
  useEffect(() => {
    async function fetchStudents() {
      if (!selectedClass) {
        setClassStudents([]);
        return;
      }
      try {
        const res = await window.api.students.getByClass(selectedClass);
        if (res.success) setClassStudents(res.data);
      } catch (err) {
        console.error('Error fetching students by class:', err);
      }
    }
    fetchStudents();
  }, [selectedClass]);

  // Handle toggling attendance (mark present / revert to unmarked)
  async function handleToggleAttendance(studentId, weekNum, isCurrentlyPresent) {
    if (!studentId) return;
    const key = `${studentId}-${weekNum}`;
    setProcessingId(key);

    try {
      let res;
      if (isCurrentlyPresent) {
        res = await window.api.attendance.unmark(studentId, month, year, weekNum);
      } else {
        res = await window.api.attendance.markPresent(studentId, month, year, weekNum);
      }
      
      if (res.success) {
        await loadAttendance();
      } else {
        console.error('Failed to toggle attendance:', res.error);
      }
    } catch (err) {
      console.error('Error toggling attendance:', err);
    } finally {
      setProcessingId(null);
    }
  }

  // Filter students by search query
  const filteredStudents = classStudents.filter((s) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return s.student_id.toLowerCase().includes(query) || s.name.toLowerCase().includes(query);
  });

  // Helper to check and get attendance record for a student's week
  const getAttendanceRecord = (studentId, weekNum) => {
    return monthLog.find((record) => record.student_id === studentId && record.week === weekNum);
  };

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
      {/* Page Header with Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Attendance</h1>
          <p className="text-sm text-surface-500 mt-1">
            Manage weekly attendance (4 times per month) for students. Selecting a new month resets the view.
          </p>
        </div>
        
        {/* Search Bar - Top Right */}
        <div className="relative w-full md:w-72">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search Student ID or Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-surface-200 rounded-lg bg-white text-surface-800 placeholder-surface-400 focus:border-brand-500 transition-colors shadow-sm"
          />
        </div>
      </div>

      {/* Controls Card: Class, Month, Year */}
      <div className="bg-white rounded-xl shadow-card border border-surface-100 p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="class-select" className="text-sm font-semibold text-surface-700">
              Class:
            </label>
            <select
              id="class-select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-4 py-2 text-sm font-medium border border-surface-200 rounded-lg bg-surface-50 text-surface-800 focus:border-brand-500 transition-colors"
            >
              <option value="">-- Choose a Class --</option>
              {classes.map((c, idx) => (
                <option key={idx} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="attendance-month" className="text-sm font-semibold text-surface-700">
              Month:
            </label>
            <select
              id="attendance-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="px-4 py-2 text-sm font-medium border border-surface-200 rounded-lg bg-surface-50 text-surface-800 focus:border-brand-500 transition-colors"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={idx} value={idx + 1}>{name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="attendance-year" className="text-sm font-semibold text-surface-700">
              Year:
            </label>
            <select
              id="attendance-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-4 py-2 text-sm font-medium border border-surface-200 rounded-lg bg-surface-50 text-surface-800 focus:border-brand-500 transition-colors"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
        
        {selectedClass && (
          <div className="text-sm text-surface-500">
            Enrolled Students: <strong className="text-surface-800">{classStudents.length}</strong>
          </div>
        )}
      </div>

      {/* Student List */}
      <div className="bg-white rounded-xl shadow-card border border-surface-100 overflow-hidden">
        {!selectedClass ? (
          <div className="px-6 py-12 text-center text-surface-400">
            <svg className="w-12 h-12 mx-auto mb-3 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347" />
            </svg>
            <p className="text-sm font-medium">No class selected</p>
            <p className="text-xs mt-1">Please select a class from the options above to view students.</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="px-6 py-12 text-center text-surface-400">
            <p className="text-sm font-medium">No students found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Student</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">ID</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Teacher</th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-surface-500 uppercase tracking-wider w-28">Week 1</th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-surface-500 uppercase tracking-wider w-28">Week 2</th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-surface-500 uppercase tracking-wider w-28">Week 3</th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-surface-500 uppercase tracking-wider w-28">Week 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filteredStudents.map((student) => {
                  return (
                    <tr key={student.student_id} className="table-row-hover">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold">
                            {student.name ? student.name.charAt(0).toUpperCase() : '?'}
                          </div>
                          <span className="font-medium text-surface-800">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-surface-500 bg-surface-50 px-2 py-1 rounded">{student.student_id}</span>
                      </td>
                      <td className="px-5 py-4 text-surface-600">
                        {student.teacher_name || '—'}
                      </td>
                      {[1, 2, 3, 4].map((weekNum) => {
                        const record = getAttendanceRecord(student.student_id, weekNum);
                        const present = !!record;
                        const key = `${student.student_id}-${weekNum}`;
                        const isProcessing = processingId === key;

                        return (
                          <td key={weekNum} className="px-5 py-4 text-center">
                            {present ? (
                              <button
                                onClick={() => handleToggleAttendance(student.student_id, weekNum, true)}
                                disabled={processingId !== null}
                                title={record.timestamp ? `Marked at: ${new Date(record.timestamp).toLocaleString()}` : ''}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors group cursor-pointer disabled:opacity-50"
                              >
                                {isProcessing ? (
                                  <div className="w-3.5 h-3.5 border-2 border-green-700/30 border-t-green-700 rounded-full animate-spin"></div>
                                ) : (
                                  <>
                                    <span className="group-hover:hidden">✓ Attended</span>
                                    <span className="hidden group-hover:inline">✗ Remove</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleAttendance(student.student_id, weekNum, false)}
                                disabled={processingId !== null}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-brand-600 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition-colors disabled:opacity-50"
                              >
                                {isProcessing ? (
                                  <div className="w-3.5 h-3.5 border-2 border-brand-600/30 border-t-brand-600 rounded-full animate-spin"></div>
                                ) : (
                                  'Mark'
                                )}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
