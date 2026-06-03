/**
 * Electron Main Process
 * 
 * Handles application lifecycle, window creation, and IPC registration.
 * Loads the React app from Vite dev server (development) or built files (production).
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDatabase, closeDatabase } = require('./database');
const { registerIpcHandlers } = require('./ipcHandlers');
const { registerExportHandlers } = require('./exportHandlers');

// Set application name for production distribution
app.setName('Institute Management System');

// Handle uncaught exceptions gracefully in production
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception in Main Process:', error);
  // Log error or notify user before quitting if needed
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Keep a global reference of the window object to prevent garbage collection
let mainWindow = null;

/**
 * Creates the main application window with appropriate settings.
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    titleBarStyle: 'default',
    backgroundColor: '#f8f9fb',
    show: false, // Show after content is ready to avoid flash
  });

  // Determine the URL to load based on environment
  const isDev = !app.isPackaged;

  if (isDev) {
    // In development, load from Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    // Open DevTools in development
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    // In production, load from built files
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Show window once content has finished loading
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ——— App Lifecycle ———

app.whenReady().then(() => {
  // Initialize the SQLite database (creates tables if needed)
  initDatabase();

  // Register all IPC handlers for frontend communication
  registerIpcHandlers(ipcMain);
  registerExportHandlers(ipcMain);

  // Create the main window
  createWindow();

  // macOS: re-create window if dock icon is clicked and no windows exist
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Graceful cleanup before app quits
app.on('will-quit', () => {
  closeDatabase();
});
