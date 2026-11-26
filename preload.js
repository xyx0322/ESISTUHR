const { contextBridge, ipcRenderer } = require('electron');

// 只向页面暴露受控的全屏接口（保持 contextIsolation 安全模型）
contextBridge.exposeInMainWorld('clockAPI', {
  enterFullscreen: () => ipcRenderer.send('fs-enter'),
  exitFullscreen: () => ipcRenderer.send('fs-exit'),
  toggleFullscreen: () => ipcRenderer.send('fs-toggle'),
});
