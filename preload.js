const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {
  quit: () => ipcRenderer.send('quit'),
  download: (url, name) => ipcRenderer.send('dl', { url, name }),
  vlc: (url) => ipcRenderer.invoke('vlc', url)
});
