/**
 * Export Handlers
 * 
 * Handles exporting data to CSV and Excel (.xlsx) formats.
 * Uses native file dialogs for save location, and Node.js libraries
 * (exceljs, csv-writer) to generate the files.
 */

const { dialog } = require('electron');
const ExcelJS = require('exceljs');
const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');
const db = require('./database');

/**
 * Register all export-related IPC handlers.
 * @param {Electron.IpcMain} ipcMain
 */
function registerExportHandlers(ipcMain) {

  // ——— Export Students ———
  ipcMain.handle('export:students', async (_event, format) => {
    try {
      const data = db.getAllStudentsForExport();
      if (data.length === 0) return { success: false, error: 'No student records to export.' };

      const columns = [
        { header: 'Student ID', key: 'student_id' },
        { header: 'Name', key: 'name' },
        { header: 'Student Phone', key: 'student_phone' },
        { header: 'Guardian Phone', key: 'guardian_phone' },
        { header: 'Class', key: 'class' },
        { header: 'Teacher', key: 'teacher_name' },
        { header: 'Enrolled On', key: 'created_at' },
      ];

      return await exportData('Students', columns, data, format);
    } catch (err) {
      console.error('[Export] students error:', err);
      return { success: false, error: err.message };
    }
  });

  // ——— Export Teachers ———
  ipcMain.handle('export:teachers', async (_event, format) => {
    try {
      const data = db.getAllTeachersForExport();
      if (data.length === 0) return { success: false, error: 'No teacher records to export.' };

      const columns = [
        { header: 'Teacher ID', key: 'teacher_id' },
        { header: 'Name', key: 'name' },
        { header: 'Contact Info', key: 'contact_info' },
      ];

      return await exportData('Teachers', columns, data, format);
    } catch (err) {
      console.error('[Export] teachers error:', err);
      return { success: false, error: err.message };
    }
  });

  // ——— Export Attendance ———
  ipcMain.handle('export:attendance', async (_event, format, startDate, endDate) => {
    try {
      const data = db.getAttendanceForExport(startDate, endDate);
      if (data.length === 0) return { success: false, error: 'No attendance records found in this date range.' };

      const columns = [
        { header: 'Attendance ID', key: 'attendance_id' },
        { header: 'Student ID', key: 'student_id' },
        { header: 'Student Name', key: 'student_name' },
        { header: 'Class', key: 'class' },
        { header: 'Date', key: 'date' },
        { header: 'Month', key: 'month' },
        { header: 'Year', key: 'year' },
        { header: 'Week', key: 'week' },
        { header: 'Status', key: 'status' },
        { header: 'Timestamp', key: 'timestamp' },
      ];

      return await exportData('Attendance', columns, data, format);
    } catch (err) {
      console.error('[Export] attendance error:', err);
      return { success: false, error: err.message };
    }
  });

  // ——— Export Payments ———
  ipcMain.handle('export:payments', async (_event, format, month, year) => {
    try {
      const data = db.getPaymentsForExport(month, year);
      if (data.length === 0) return { success: false, error: 'No payment records found for this period.' };

      const columns = [
        { header: 'Payment ID', key: 'payment_id' },
        { header: 'Student ID', key: 'student_id' },
        { header: 'Student Name', key: 'student_name' },
        { header: 'Class', key: 'class' },
        { header: 'Month', key: 'month' },
        { header: 'Year', key: 'year' },
        { header: 'Status', key: 'status' },
        { header: 'Paid At', key: 'paid_at' },
      ];

      return await exportData('Payments', columns, data, format);
    } catch (err) {
      console.error('[Export] payments error:', err);
      return { success: false, error: err.message };
    }
  });
}

/**
 * Generic export function that handles both CSV and XLSX formats.
 * Opens a native save dialog, then writes the file.
 * 
 * @param {string} title - Name used in the default filename
 * @param {Array} columns - Column definitions [{header, key}]
 * @param {Array} data - Array of row objects
 * @param {string} format - 'csv' or 'xlsx'
 */
async function exportData(title, columns, data, format) {
  const ext = format === 'xlsx' ? 'xlsx' : 'csv';
  const filterName = format === 'xlsx' ? 'Excel Workbook' : 'CSV File';
  const timestamp = new Date().toISOString().split('T')[0];
  const defaultName = `${title}_${timestamp}.${ext}`;

  const { canceled, filePath } = await dialog.showSaveDialog({
    title: `Export ${title}`,
    defaultPath: defaultName,
    filters: [
      { name: filterName, extensions: [ext] },
    ],
  });

  if (canceled || !filePath) {
    return { success: false, error: 'Export cancelled by user.' };
  }

  if (format === 'xlsx') {
    // ——— Excel Export ———
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Institute Management System';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(title);
    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: Math.max(col.header.length + 4, 15),
    }));

    // Style header row
    worksheet.getRow(1).font = { bold: true, size: 11 };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0EBFF' },
    };

    // Add data rows
    data.forEach(row => worksheet.addRow(row));

    // Auto-filter
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: data.length + 1, column: columns.length },
    };

    await workbook.xlsx.writeFile(filePath);
  } else {
    // ——— CSV Export ———
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: columns.map(col => ({ id: col.key, title: col.header })),
    });

    await csvWriter.writeRecords(data);
  }

  return { success: true, filePath };
}

module.exports = { registerExportHandlers };
