/**
 * Electron Preload Script
 * 
 * Exposes a secure API bridge between the renderer process (React) and the
 * main process (Node.js/Electron) using contextBridge. This ensures the
 * renderer never has direct access to Node.js APIs.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {

  // ——— Students ———
  students: {
    /** Get all students with their teacher name */
    getAll: () => ipcRenderer.invoke('students:getAll'),
    /** Get all students in a specific class */
    getByClass: (className) => ipcRenderer.invoke('students:getByClass', className),
    /** Get a single student by ID */
    getById: (studentId) => ipcRenderer.invoke('students:getById', studentId),
    /** Create a new student. Returns the new student record with generated ID */
    create: (data) => ipcRenderer.invoke('students:create', data),
    /** Update an existing student's info */
    update: (studentId, data) => ipcRenderer.invoke('students:update', studentId, data),
    /** Delete a student by ID */
    delete: (studentId) => ipcRenderer.invoke('students:delete', studentId),
    /** Get total count of students */
    getCount: () => ipcRenderer.invoke('students:getCount'),
  },

  // ——— Classes ———
  classes: {
    /** Get all distinct classes */
    getAll: () => ipcRenderer.invoke('classes:getAll'),
  },

  // ——— Teachers ———
  teachers: {
    /** Get all teachers */
    getAll: () => ipcRenderer.invoke('teachers:getAll'),
    /** Get a single teacher by ID */
    getById: (teacherId) => ipcRenderer.invoke('teachers:getById', teacherId),
    /** Create a new teacher. Returns the new record */
    create: (data) => ipcRenderer.invoke('teachers:create', data),
    /** Update a teacher */
    update: (teacherId, data) => ipcRenderer.invoke('teachers:update', teacherId, data),
    /** Delete a teacher */
    delete: (teacherId) => ipcRenderer.invoke('teachers:delete', teacherId),
    /** Get total count of teachers */
    getCount: () => ipcRenderer.invoke('teachers:getCount'),
  },

  // ——— Attendance ———
  attendance: {
    /** Mark a student as present for a week of a month */
    markPresent: (studentId, month, year, week) => ipcRenderer.invoke('attendance:markPresent', studentId, month, year, week),
    /** Unmark a student's attendance for a week of a month */
    unmark: (studentId, month, year, week) => ipcRenderer.invoke('attendance:unmark', studentId, month, year, week),
    /** Get attendance records for a specific month and year */
    getByMonth: (month, year) => ipcRenderer.invoke('attendance:getByMonth', month, year),
    /** Get today's attendance log */
    getToday: () => ipcRenderer.invoke('attendance:getToday'),
    /** Get attendance for a specific date range */
    getByDateRange: (startDate, endDate) => ipcRenderer.invoke('attendance:getByDateRange', startDate, endDate),
    /** Get today's attendance count */
    getTodayCount: () => ipcRenderer.invoke('attendance:getTodayCount'),
    /** Check if student already marked present today */
    isMarkedToday: (studentId) => ipcRenderer.invoke('attendance:isMarkedToday', studentId),
  },

  // ——— Fees / Payments ———
  fees: {
    /** Get all payment records for a given month/year */
    getByMonth: (month, year) => ipcRenderer.invoke('fees:getByMonth', month, year),
    /** Mark a student's fee as paid for a given month/year */
    markPaid: (studentId, month, year) => ipcRenderer.invoke('fees:markPaid', studentId, month, year),
    /** Mark a student's fee as pending for a given month/year */
    markPending: (studentId, month, year) => ipcRenderer.invoke('fees:markPending', studentId, month, year),
    /** Get count of pending payments for current month */
    getPendingCount: () => ipcRenderer.invoke('fees:getPendingCount'),
    /** Initialize payment records for all students for a given month/year */
    initMonth: (month, year) => ipcRenderer.invoke('fees:initMonth', month, year),
  },

  // ——— Export ———
  export: {
    /** Export students to CSV/Excel */
    students: (format) => ipcRenderer.invoke('export:students', format),
    /** Export teachers to CSV/Excel */
    teachers: (format) => ipcRenderer.invoke('export:teachers', format),
    /** Export attendance to CSV/Excel with optional date range */
    attendance: (format, startDate, endDate) => ipcRenderer.invoke('export:attendance', format, startDate, endDate),
    /** Export payment records to CSV/Excel with optional month/year */
    payments: (format, month, year) => ipcRenderer.invoke('export:payments', format, month, year),
  },
});
