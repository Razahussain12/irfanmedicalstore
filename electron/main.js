const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const { autoUpdater } = require('electron-updater')
const Store = require('electron-store')

// Initialize electron store for settings
const store = new Store()

let mainWindow
let tray = null
const isDev = process.argv.includes('--dev')

// Development mode logging
if (isDev) {
  console.log('Running in development mode')
}

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false, // Don't show until ready
    titleBarStyle: 'default'
  })

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'))
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    
    // Focus on window
    if (isDev) {
      mainWindow.focus()
    }
  })

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Handle minimize to tray
  mainWindow.on('minimize', (event) => {
    if (store.get('minimizeToTray', true)) {
      event.preventDefault()
      mainWindow.hide()
    }
  })

  // Handle close button
  mainWindow.on('close', (event) => {
    if (!app.isQuiting && store.get('closeToTray', true)) {
      event.preventDefault()
      mainWindow.hide()
    }
  })

  // Create application menu
  createMenu()
}

function createTray() {
  const iconPath = path.join(__dirname, 'assets', 'icon.png')
  tray = new Tray(iconPath)
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Irfan Pharmacy',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
      }
    },
    {
      label: 'Notifications',
      submenu: [
        {
          label: 'Low Stock Alerts',
          click: () => {
            mainWindow.show()
            mainWindow.webContents.send('navigate-to', '/dashboard')
          }
        },
        {
          label: 'Expiry Alerts',
          click: () => {
            mainWindow.show()
            mainWindow.webContents.send('navigate-to', '/dashboard')
          }
        }
      ]
    },
    { type: 'separator' },
    {
      label: 'Settings',
      click: () => {
        // Open settings dialog
        showSettingsDialog()
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuiting = true
        app.quit()
      }
    }
  ])
  
  tray.setToolTip('Irfan Pharmacy Management System')
  tray.setContextMenu(contextMenu)
  
  // Double click to show window
  tray.on('double-click', () => {
    mainWindow.show()
    mainWindow.focus()
  })
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Bill',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('navigate-to', '/billing')
          }
        },
        { type: 'separator' },
        {
          label: 'Print',
          accelerator: 'CmdOrCtrl+P',
          click: () => {
            mainWindow.webContents.print()
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.isQuiting = true
            app.quit()
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Dashboard',
          accelerator: 'CmdOrCtrl+1',
          click: () => {
            mainWindow.webContents.send('navigate-to', '/dashboard')
          }
        },
        {
          label: 'Inventory',
          accelerator: 'CmdOrCtrl+2',
          click: () => {
            mainWindow.webContents.send('navigate-to', '/inventory')
          }
        },
        {
          label: 'Billing',
          accelerator: 'CmdOrCtrl+3',
          click: () => {
            mainWindow.webContents.send('navigate-to', '/billing')
          }
        },
        { type: 'separator' },
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.reload()
          }
        },
        {
          label: 'Force Reload',
          accelerator: 'CmdOrCtrl+Shift+R',
          click: () => {
            mainWindow.webContents.reloadIgnoringCache()
          }
        },
        {
          label: 'Toggle Developer Tools',
          accelerator: process.platform === 'darwin' ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
          click: () => {
            mainWindow.webContents.toggleDevTools()
          }
        }
      ]
    },
    {
      label: 'Tools',
      submenu: [
        {
          label: 'Sync Data',
          click: () => {
            mainWindow.webContents.send('sync-data')
          }
        },
        {
          label: 'Backup Data',
          click: () => {
            showBackupDialog()
          }
        },
        { type: 'separator' },
        {
          label: 'Settings',
          click: () => {
            showSettingsDialog()
          }
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Irfan Pharmacy',
              message: 'Irfan Pharmacy Management System',
              detail: 'Version 1.0.0\nBuilt with Electron, React, and Node.js\n\nA comprehensive pharmacy management solution with offline-first capabilities.'
            })
          }
        },
        {
          label: 'Check for Updates',
          click: () => {
            autoUpdater.checkForUpdatesAndNotify()
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function showSettingsDialog() {
  const settingsWindow = new BrowserWindow({
    width: 500,
    height: 400,
    parent: mainWindow,
    modal: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  settingsWindow.loadFile(path.join(__dirname, 'settings.html'))
}

function showBackupDialog() {
  dialog.showSaveDialog(mainWindow, {
    title: 'Backup Data',
    defaultPath: `irfan-pharmacy-backup-${new Date().toISOString().split('T')[0]}.json`,
    filters: [
      { name: 'JSON Files', extensions: ['json'] }
    ]
  }).then(result => {
    if (!result.canceled) {
      mainWindow.webContents.send('backup-data', result.filePath)
    }
  })
}

// App event handlers
app.whenReady().then(() => {
  createWindow()
  createTray()

  // Auto updater
  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify()
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  app.isQuiting = true
})

// IPC handlers
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

ipcMain.handle('get-setting', (event, key, defaultValue) => {
  return store.get(key, defaultValue)
})

ipcMain.handle('set-setting', (event, key, value) => {
  store.set(key, value)
})

ipcMain.handle('show-notification', (event, options) => {
  const { Notification } = require('electron')
  
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: options.title || 'Irfan Pharmacy',
      body: options.body,
      icon: path.join(__dirname, 'assets', 'icon.png')
    })
    
    notification.show()
    
    notification.on('click', () => {
      mainWindow.show()
      mainWindow.focus()
    })
  }
})

ipcMain.handle('print-bill', (event, billData) => {
  // Create a new window for printing
  const printWindow = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Load print template with bill data
  printWindow.loadFile(path.join(__dirname, 'print-template.html'))
  
  printWindow.webContents.once('ready-to-show', () => {
    printWindow.webContents.send('bill-data', billData)
    
    // Print
    printWindow.webContents.print({
      silent: false,
      printBackground: true,
      margins: { marginType: 'minimum' }
    }, (success, failureReason) => {
      if (!success) {
        console.error('Print failed:', failureReason)
      }
      printWindow.close()
    })
  })
})

// Auto updater events
autoUpdater.on('checking-for-update', () => {
  console.log('Checking for update...')
})

autoUpdater.on('update-available', (info) => {
  console.log('Update available.')
})

autoUpdater.on('update-not-available', (info) => {
  console.log('Update not available.')
})

autoUpdater.on('error', (err) => {
  console.log('Error in auto-updater. ' + err)
})

autoUpdater.on('download-progress', (progressObj) => {
  let log_message = "Download speed: " + progressObj.bytesPerSecond
  log_message = log_message + ' - Downloaded ' + progressObj.percent + '%'
  log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')'
  console.log(log_message)
})

autoUpdater.on('update-downloaded', (info) => {
  console.log('Update downloaded')
  autoUpdater.quitAndInstall()
})
