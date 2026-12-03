const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let win, pendingName = null;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 600, backgroundColor: '#0f1115', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false,
      webSecurity: false,                 // يلغي قيود CORS و Mixed Content: الصفحة تتصل بأي سيرفر IPTV
      allowRunningInsecureContent: true, autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });

  // التحميل: يحفظ في Downloads\FreeIPTV ويكمل تلقائياً لو اتقطع
  win.webContents.session.on('will-download', (e, item) => {
    const dir = path.join(app.getPath('downloads'), 'FreeIPTV');
    fs.mkdirSync(dir, { recursive: true });
    const ext = path.extname(item.getFilename()) || '.mp4';
    const name = (pendingName ? pendingName.replace(/[\\/:*?"<>|]/g, '_') + ext : item.getFilename());
    pendingName = null;
    item.setSavePath(path.join(dir, name));
    item.on('updated', (_e, state) => {
      if (state === 'interrupted' && item.canResume()) item.resume();
      const t = item.getTotalBytes();
      if (win && t > 0) win.setProgressBar(item.getReceivedBytes() / t);
    });
    item.once('done', () => { if (win) win.setProgressBar(-1); });
  });
}

ipcMain.on('quit', () => app.quit());
ipcMain.on('dl', (_e, { url, name }) => { pendingName = name; win.webContents.downloadURL(url); });
ipcMain.handle('vlc', (_e, url) => {
  const cands = [
    'C:\\Program Files\\VideoLAN\\VLC\\vlc.exe', 'C:\\Program Files (x86)\\VideoLAN\\VLC\\vlc.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'VideoLAN', 'VLC', 'vlc.exe')
  ];
  const exe = cands.find(p => fs.existsSync(p));
  if (!exe) return false;
  spawn(exe, [url], { detached: true, stdio: 'ignore' }).unref();
  return true;
});

app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) {
    try {
      const { autoUpdater } = require('electron-updater');
      autoUpdater.autoDownload = true;
      autoUpdater.autoInstallOnAppQuit = true;
      const check = () => autoUpdater.checkForUpdatesAndNotify().catch(() => {});
      check(); setInterval(check, 6 * 60 * 60 * 1000);
    } catch (_) {}
  }
});
app.on('window-all-closed', () => app.quit());
