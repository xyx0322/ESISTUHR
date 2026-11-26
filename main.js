const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 760,
    height: 760,
    minWidth: 320,
    minHeight: 320,
    backgroundColor: '#0d0d0d',
    title: 'ESISTUHR文字时间',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  // 全屏控制：由渲染进程经 preload 暴露的 clockAPI 触发（F 进入 / ESC 退出）
  const winOf = (e) => BrowserWindow.fromWebContents(e.sender);
  ipcMain.on('fs-enter', (e) => { const w = winOf(e); if (w) w.setFullScreen(true); });
  ipcMain.on('fs-exit', (e) => { const w = winOf(e); if (w) w.setFullScreen(false); });
  ipcMain.on('fs-toggle', (e) => { const w = winOf(e); if (w) w.setFullScreen(!w.isFullScreen()); });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
