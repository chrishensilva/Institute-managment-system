/**
 * IPC Handlers
 * 
 * Registers all IPC (Inter-Process Communication) handlers that bridge the
 * React frontend with the Node.js/SQLite backend. Each handler maps to a
 * database operation exposed through the preload script.
 */

const db = require('./database');

/**
 * Register all IPC handlers on the given ipcMain instance.
 * @param {Electron.IpcMain} ipcMain
 */
function registerIpcHandlers(ipcMain) {

  // ——— Students ———

  ipcMain.handle('students:getAll', async () => {
    try {
      return { success: true, data: db.getAllStudents() };
    } catch (err) {
      console.error('[IPC] students:getAll error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:getByClass', async (_event, className) => {
    try {
      return { success: true, data: db.getStudentsByClass(className) };
    } catch (err) {
      console.error('[IPC] students:getByClass error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:getById', async (_event, studentId) => {
    try {
      const student = db.getStudentById(studentId);
      if (!student) return { success: false, error: 'Student not found' };
      return { success: true, data: student };
    } catch (err) {
      console.error('[IPC] students:getById error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:create', async (_event, data) => {
    try {
      const student = db.createStudent(data);
      return { success: true, data: student };
    } catch (err) {
      console.error('[IPC] students:create error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:update', async (_event, studentId, data) => {
    try {
      const student = db.updateStudent(studentId, data);
      return { success: true, data: student };
    } catch (err) {
      console.error('[IPC] students:update error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:delete', async (_event, studentId) => {
    try {
      db.deleteStudent(studentId);
      return { success: true };
    } catch (err) {
      console.error('[IPC] students:delete error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('students:getCount', async () => {
    try {
      return { success: true, data: db.getStudentCount() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // ——— Classes ———

  ipcMain.handle('classes:getAll', async () => {
    try {
      return { success: true, data: db.getDistinctClasses() };
    } catch (err) {
      console.error('[IPC] classes:getAll error:', err);
      return { success: false, error: err.message };
    }
  });

  // ——— Teachers ———

  ipcMain.handle('teachers:getAll', async () => {
    try {
      return { success: true, data: db.getAllTeachers() };
    } catch (err) {
      console.error('[IPC] teachers:getAll error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('teachers:getById', async (_event, teacherId) => {
    try {
      const teacher = db.getTeacherById(teacherId);
      if (!teacher) return { success: false, error: 'Teacher not found' };
      return { success: true, data: teacher };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('teachers:create', async (_event, data) => {
    try {
      const teacher = db.createTeacher(data);
      return { success: true, data: teacher };
    } catch (err) {
      console.error('[IPC] teachers:create error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('teachers:update', async (_event, teacherId, data) => {
    try {
      const teacher = db.updateTeacher(teacherId, data);
      return { success: true, data: teacher };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('teachers:delete', async (_event, teacherId) => {
    try {
      db.deleteTeacher(teacherId);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('teachers:getCount', async () => {
    try {
      return { success: true, data: db.getTeacherCount() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // ——— Attendance ———

  ipcMain.handle('attendance:markPresent', async (_event, studentId, month, year, week) => {
    try {
      // Validate student exists
      const student = db.getStudentById(studentId);
      if (!student) {
        return { success: false, error: 'Invalid Student ID. No student found.' };
      }
      const result = db.markAttendance(studentId, month, year, week);
      return { success: true, data: { ...result, student } };
    } catch (err) {
      console.error('[IPC] attendance:markPresent error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:unmark', async (_event, studentId, month, year, week) => {
    try {
      const result = db.unmarkAttendance(studentId, month, year, week);
      return { success: true, data: result };
    } catch (err) {
      console.error('[IPC] attendance:unmark error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:getByMonth', async (_event, month, year) => {
    try {
      return { success: true, data: db.getAttendanceByMonth(month, year) };
    } catch (err) {
      console.error('[IPC] attendance:getByMonth error:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:getToday', async () => {
    try {
      return { success: true, data: db.getTodayAttendance() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:getByDateRange', async (_event, startDate, endDate) => {
    try {
      return { success: true, data: db.getAttendanceByDateRange(startDate, endDate) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:getTodayCount', async () => {
    try {
      return { success: true, data: db.getTodayAttendanceCount() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('attendance:isMarkedToday', async (_event, studentId) => {
    try {
      return { success: true, data: db.isMarkedToday(studentId) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // ——— Fees / Payments ———

  ipcMain.handle('fees:getByMonth', async (_event, month, year) => {
    try {
      // First ensure records exist for all students this month
      db.initMonthPayments(month, year);
      return { success: true, data: db.getPaymentsByMonth(month, year) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fees:markPaid', async (_event, studentId, month, year) => {
    try {
      db.markFeePaid(studentId, month, year);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fees:markPending', async (_event, studentId, month, year) => {
    try {
      db.markFeePending(studentId, month, year);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fees:getPendingCount', async () => {
    try {
      return { success: true, data: db.getPendingFeeCount() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fees:initMonth', async (_event, month, year) => {
    try {
      const result = db.initMonthPayments(month, year);
      return { success: true, data: result };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

module.exports = { registerIpcHandlers };
