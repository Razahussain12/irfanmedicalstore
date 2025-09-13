const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // Settings
  getSetting: (key, defaultValue) => ipcRenderer.invoke('get-setting', key, defaultValue),
  setSetting: (key, value) => ipcRenderer.invoke('set-setting', key, value),
  
  // Notifications
  showNotification: (options) => ipcRenderer.invoke('show-notification', options),
  
  // Printing
  printBill: (billData) => ipcRenderer.invoke('print-bill', billData),
  
  // Navigation
  onNavigateTo: (callback) => ipcRenderer.on('navigate-to', callback),
  removeNavigateListener: () => ipcRenderer.removeAllListeners('navigate-to'),
  
  // Data sync
  onSyncData: (callback) => ipcRenderer.on('sync-data', callback),
  removeSyncListener: () => ipcRenderer.removeAllListeners('sync-data'),
  
  // Backup
  onBackupData: (callback) => ipcRenderer.on('backup-data', callback),
  removeBackupListener: () => ipcRenderer.removeAllListeners('backup-data'),
  
  // Print template
  onBillData: (callback) => ipcRenderer.on('bill-data', callback),
  removeBillDataListener: () => ipcRenderer.removeAllListeners('bill-data')
})
