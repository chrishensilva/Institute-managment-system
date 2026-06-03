/**
 * Database Module (SQLite)
 * 
 * Initializes the SQLite database and provides all CRUD functions for:
 * - Students (auto-generated IDs like STU-2025-0001)
 * - Teachers
 * - Attendance
 * - Payments (Fee Tracking)
 * 
 * The database file is stored in the user's app data directory so it persists
 * across updates and is not bundled with the application code.
 */

const Database = require('better-sqlite3');
const { app } = require('electron');
const path = require('path');

let db = null;

/**
 * Initialize the database connection and create tables if they don't exist.
 */
function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'institute.db');
  console.log('[DB] Database path:', dbPath);

  db = new Database(dbPath);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');
  // Enable foreign key constraints
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS teachers (
      teacher_id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT NOT NULL,
      contact_info TEXT,
      class        TEXT
    );

    CREATE TABLE IF NOT EXISTS students (
      student_id     TEXT PRIMARY KEY,
      name           TEXT NOT NULL,
      student_phone  TEXT,
      guardian_phone TEXT,
      class          TEXT,
      teacher_id     INTEGER REFERENCES teachers(teacher_id) ON DELETE SET NULL,
      created_at     TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attendance (
      attendance_id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id    TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
      date          TEXT NOT NULL,
      month         INTEGER NOT NULL,
      year          INTEGER NOT NULL,
      week          INTEGER NOT NULL,
      status        TEXT DEFAULT 'Present',
      timestamp     TEXT DEFAULT (datetime('now')),
      UNIQUE(student_id, month, year, week)
    );

    CREATE TABLE IF NOT EXISTS payments (
      payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
      month      INTEGER NOT NULL,
      year       INTEGER NOT NULL,
      status     TEXT DEFAULT 'Pending',
      paid_at    TEXT,
      UNIQUE(student_id, month, year)
    );
  `);

  console.log('[DB] Tables initialized successfully.');

  // Migration: Add 'class' to 'teachers' if it doesn't exist
  const teachersInfo = db.pragma('table_info(teachers)');
  const hasTeacherClass = teachersInfo.some(c => c.name === 'class');
  if (!hasTeacherClass) {
    try {
      db.exec('ALTER TABLE teachers ADD COLUMN class TEXT;');
      console.log('[DB] Migration: Added class column to teachers table.');
    } catch (err) {
      console.error('[DB] Migration error for teachers.class:', err);
    }
  }

  // Migration: Add 'month', 'year', 'week' to 'attendance' if it doesn't exist
  const attendanceInfo = db.pragma('table_info(attendance)');
  const hasAttendanceMonth = attendanceInfo.some(c => c.name === 'month');
  if (!hasAttendanceMonth) {
    try {
      console.log('[DB] Migration: Updating attendance table schema...');
      db.exec('ALTER TABLE attendance RENAME TO old_attendance;');
      
      db.exec(`
        CREATE TABLE attendance (
          attendance_id INTEGER PRIMARY KEY AUTOINCREMENT,
          student_id    TEXT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
          date          TEXT NOT NULL,
          month         INTEGER NOT NULL,
          year          INTEGER NOT NULL,
          week          INTEGER NOT NULL,
          status        TEXT DEFAULT 'Present',
          timestamp     TEXT DEFAULT (datetime('now')),
          UNIQUE(student_id, month, year, week)
        );
      `);

      const oldRecords = db.prepare('SELECT * FROM old_attendance').all();
      const insert = db.prepare(`
        INSERT OR IGNORE INTO attendance (attendance_id, student_id, date, month, year, week, status, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const migrateTx = db.transaction((records) => {
        for (const row of records) {
          const dateParts = row.date.split('-');
          const year = parseInt(dateParts[0], 10) || new Date().getFullYear();
          const month = parseInt(dateParts[1], 10) || (new Date().getMonth() + 1);
          const day = parseInt(dateParts[2], 10) || new Date().getDate();

          let week = 4;
          if (day <= 7) week = 1;
          else if (day <= 14) week = 2;
          else if (day <= 21) week = 3;

          insert.run(row.attendance_id, row.student_id, row.date, month, year, week, row.status, row.timestamp);
        }
      });
      migrateTx(oldRecords);

      db.exec('DROP TABLE old_attendance;');
      console.log('[DB] Migration: Attendance table successfully upgraded.');
    } catch (err) {
      console.error('[DB] Migration error for attendance table:', err);
    }
  }
}

// ——————————————————————————————————————
//  Student Operations
// ——————————————————————————————————————

/**
 * Generate a unique student ID in the format STU-YYYY-####
 */
function generateStudentId() {
  const year = new Date().getFullYear();
  const prefix = `STU-${year}-`;

  const row = db.prepare(`
    SELECT student_id FROM students
    WHERE student_id LIKE ?
    ORDER BY student_id DESC
    LIMIT 1
  `).get(`${prefix}%`);

  let nextNum = 1;
  if (row) {
    const lastNum = parseInt(row.student_id.split('-')[2], 10);
    nextNum = lastNum + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, '0')}`;
}

function getAllStudents() {
  return db.prepare(`
    SELECT s.*, t.name AS teacher_name
    FROM students s
    LEFT JOIN teachers t ON s.teacher_id = t.teacher_id
    ORDER BY s.created_at DESC
  `).all();
}

function getStudentById(studentId) {
  return db.prepare(`
    SELECT s.*, t.name AS teacher_name
    FROM students s
    LEFT JOIN teachers t ON s.teacher_id = t.teacher_id
    WHERE s.student_id = ?
  `).get(studentId);
}

function createStudent(data) {
  const studentId = generateStudentId();
  db.prepare(`
    INSERT INTO students (student_id, name, student_phone, guardian_phone, class, teacher_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(studentId, data.name, data.student_phone, data.guardian_phone, data.class, data.teacher_id || null);

  return getStudentById(studentId);
}

function updateStudent(studentId, data) {
  db.prepare(`
    UPDATE students
    SET name = ?, student_phone = ?, guardian_phone = ?, class = ?, teacher_id = ?
    WHERE student_id = ?
  `).run(data.name, data.student_phone, data.guardian_phone, data.class, data.teacher_id || null, studentId);

  return getStudentById(studentId);
}

function deleteStudent(studentId) {
  return db.prepare('DELETE FROM students WHERE student_id = ?').run(studentId);
}

function getStudentCount() {
  return db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
}

// ——————————————————————————————————————
//  Teacher Operations
// ——————————————————————————————————————

function getAllTeachers() {
  return db.prepare('SELECT * FROM teachers ORDER BY name ASC').all();
}

function getTeacherById(teacherId) {
  return db.prepare('SELECT * FROM teachers WHERE teacher_id = ?').get(teacherId);
}

function createTeacher(data) {
  const result = db.prepare(`
    INSERT INTO teachers (name, contact_info, class)
    VALUES (?, ?, ?)
  `).run(data.name, data.contact_info, data.class);

  return getTeacherById(result.lastInsertRowid);
}

function updateTeacher(teacherId, data) {
  db.prepare(`
    UPDATE teachers SET name = ?, contact_info = ?, class = ?
    WHERE teacher_id = ?
  `).run(data.name, data.contact_info, data.class, teacherId);

  return getTeacherById(teacherId);
}

function deleteTeacher(teacherId) {
  return db.prepare('DELETE FROM teachers WHERE teacher_id = ?').run(teacherId);
}

function getTeacherCount() {
  return db.prepare('SELECT COUNT(*) AS count FROM teachers').get().count;
}

// ——————————————————————————————————————
//  Attendance Operations
// ——————————————————————————————————————

function markAttendance(studentId, month, year, week) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const now = new Date();
  const m = month !== undefined && month !== null ? parseInt(month, 10) : (now.getMonth() + 1);
  const y = year !== undefined && year !== null ? parseInt(year, 10) : now.getFullYear();
  
  let w = week;
  if (w === undefined || w === null) {
    const day = now.getDate();
    if (day <= 7) w = 1;
    else if (day <= 14) w = 2;
    else if (day <= 21) w = 3;
    else w = 4;
  } else {
    w = parseInt(w, 10);
  }

  // Determine a date for the attendance record
  let recordDate = today;
  if (m !== now.getMonth() + 1 || y !== now.getFullYear()) {
    let day = 1;
    if (w === 1) day = 1;
    else if (w === 2) day = 8;
    else if (w === 3) day = 15;
    else day = 22;
    recordDate = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  // Check if already marked for this specific month, year, and week
  const existing = db.prepare(`
    SELECT * FROM attendance WHERE student_id = ? AND month = ? AND year = ? AND week = ?
  `).get(studentId, m, y, w);

  if (existing) {
    return { alreadyMarked: true, record: existing };
  }

  const result = db.prepare(`
    INSERT INTO attendance (student_id, date, month, year, week, status)
    VALUES (?, ?, ?, ?, ?, 'Present')
  `).run(studentId, recordDate, m, y, w);

  const record = db.prepare('SELECT * FROM attendance WHERE attendance_id = ?').get(result.lastInsertRowid);
  return { alreadyMarked: false, record };
}

function unmarkAttendance(studentId, month, year, week) {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  const w = parseInt(week, 10);
  db.prepare(`
    DELETE FROM attendance WHERE student_id = ? AND month = ? AND year = ? AND week = ?
  `).run(studentId, m, y, w);
  return { success: true };
}

function getAttendanceByMonth(month, year) {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  return db.prepare(`
    SELECT a.*, s.name AS student_name, s.class
    FROM attendance a
    JOIN students s ON a.student_id = s.student_id
    WHERE a.month = ? AND a.year = ?
    ORDER BY a.timestamp DESC
  `).all(m, y);
}

function getTodayAttendance() {
  const today = new Date().toISOString().split('T')[0];
  return db.prepare(`
    SELECT a.*, s.name AS student_name, s.class
    FROM attendance a
    JOIN students s ON a.student_id = s.student_id
    WHERE a.date = ?
    ORDER BY a.timestamp DESC
  `).all(today);
}

function getAttendanceByDateRange(startDate, endDate) {
  return db.prepare(`
    SELECT a.*, s.name AS student_name, s.class
    FROM attendance a
    JOIN students s ON a.student_id = s.student_id
    WHERE a.date BETWEEN ? AND ?
    ORDER BY a.date DESC, a.timestamp DESC
  `).all(startDate, endDate);
}

function getTodayAttendanceCount() {
  const today = new Date().toISOString().split('T')[0];
  return db.prepare('SELECT COUNT(*) AS count FROM attendance WHERE date = ?').get(today).count;
}

function isMarkedToday(studentId) {
  const today = new Date().toISOString().split('T')[0];
  const row = db.prepare('SELECT COUNT(*) AS count FROM attendance WHERE student_id = ? AND date = ?').get(studentId, today);
  return row.count > 0;
}

// ——————————————————————————————————————
//  Payment / Fee Operations
// ——————————————————————————————————————

function getPaymentsByMonth(month, year) {
  return db.prepare(`
    SELECT p.*, s.name AS student_name, s.class
    FROM payments p
    JOIN students s ON p.student_id = s.student_id
    WHERE p.month = ? AND p.year = ?
    ORDER BY s.name ASC
  `).all(month, year);
}

function markFeePaid(studentId, month, year) {
  // Upsert: insert or update
  db.prepare(`
    INSERT INTO payments (student_id, month, year, status, paid_at)
    VALUES (?, ?, ?, 'Paid', datetime('now'))
    ON CONFLICT(student_id, month, year) DO UPDATE SET status = 'Paid', paid_at = datetime('now')
  `).run(studentId, month, year);

  return { success: true };
}

function markFeePending(studentId, month, year) {
  db.prepare(`
    INSERT INTO payments (student_id, month, year, status, paid_at)
    VALUES (?, ?, ?, 'Pending', NULL)
    ON CONFLICT(student_id, month, year) DO UPDATE SET status = 'Pending', paid_at = NULL
  `).run(studentId, month, year);

  return { success: true };
}

function getPendingFeeCount() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  // Count students who DON'T have a 'Paid' record for this month
  const totalStudents = getStudentCount();
  const paidCount = db.prepare(`
    SELECT COUNT(*) AS count FROM payments
    WHERE month = ? AND year = ? AND status = 'Paid'
  `).get(month, year).count;

  return totalStudents - paidCount;
}

function initMonthPayments(month, year) {
  const students = db.prepare('SELECT student_id FROM students').all();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO payments (student_id, month, year, status)
    VALUES (?, ?, ?, 'Pending')
  `);

  const insertMany = db.transaction((students) => {
    for (const s of students) {
      insert.run(s.student_id, month, year);
    }
  });

  insertMany(students);
  return { initialized: students.length };
}

// ——————————————————————————————————————
//  Classes / Misc Operations
// ——————————————————————————————————————

function getDistinctClasses() {
  const rows = db.prepare(`
    SELECT DISTINCT class FROM students 
    WHERE class IS NOT NULL AND class != '' 
    ORDER BY class ASC
  `).all();
  return rows.map(r => r.class);
}

function getStudentsByClass(className) {
  return db.prepare(`
    SELECT s.*, t.name AS teacher_name
    FROM students s
    LEFT JOIN teachers t ON s.teacher_id = t.teacher_id
    WHERE s.class = ?
    ORDER BY s.name ASC
  `).all(className);
}

// ——————————————————————————————————————
//  Export Data Accessors
// ——————————————————————————————————————

function getAllStudentsForExport() {
  return db.prepare(`
    SELECT s.student_id, s.name, s.student_phone, s.guardian_phone, s.class, 
           COALESCE(t.name, 'Unassigned') AS teacher_name, s.created_at
    FROM students s
    LEFT JOIN teachers t ON s.teacher_id = t.teacher_id
    ORDER BY s.name ASC
  `).all();
}

function getAllTeachersForExport() {
  return db.prepare('SELECT * FROM teachers ORDER BY name ASC').all();
}

function getAttendanceForExport(startDate, endDate) {
  return db.prepare(`
    SELECT a.attendance_id, a.student_id, s.name AS student_name, s.class,
           a.date, a.month, a.year, a.week, a.status, a.timestamp
    FROM attendance a
    JOIN students s ON a.student_id = s.student_id
    WHERE a.date BETWEEN ? AND ?
    ORDER BY a.date DESC
  `).all(startDate, endDate);
}

function getPaymentsForExport(month, year) {
  return db.prepare(`
    SELECT p.payment_id, p.student_id, s.name AS student_name, s.class,
           p.month, p.year, p.status, p.paid_at
    FROM payments p
    JOIN students s ON p.student_id = s.student_id
    WHERE p.month = ? AND p.year = ?
    ORDER BY s.name ASC
  `).all(month, year);
}

function closeDatabase() {
  if (db) {
    try {
      console.log('[DB] Closing database connection...');
      db.close();
      db = null;
    } catch (err) {
      console.error('[DB] Error closing database:', err);
    }
  }
}

// Export all functions
module.exports = {
  initDatabase,
  closeDatabase,
  // Students
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentCount,
  // Teachers
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getTeacherCount,
  // Attendance
  markAttendance,
  unmarkAttendance,
  getTodayAttendance,
  getAttendanceByMonth,
  getAttendanceByDateRange,
  getTodayAttendanceCount,
  isMarkedToday,
  // Payments
  getPaymentsByMonth,
  markFeePaid,
  markFeePending,
  getPendingFeeCount,
  initMonthPayments,
  // Export
  getAllStudentsForExport,
  getAllTeachersForExport,
  getAttendanceForExport,
  getPaymentsForExport,
  // Classes
  getDistinctClasses,
  getStudentsByClass,
};
