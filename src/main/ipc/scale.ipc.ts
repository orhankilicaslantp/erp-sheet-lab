import { BrowserWindow, ipcMain } from 'electron'

// Backend developer: RS232 terazi entegrasyonunu burada gerçekleştirin.
// Teraziden gelen veriyi: mainWindow.webContents.send('scale:weight', reading)
// Bağlantı durumu için: mainWindow.webContents.send('scale:status', status)

export function registerScaleIpc(mainWindow: BrowserWindow): void {
  let interval: ReturnType<typeof setInterval> | null = null

  ipcMain.handle('scale:start-mock', () => {
    if (interval) clearInterval(interval)
    let base = 12.45
    interval = setInterval(() => {
      base = base + (Math.random() - 0.5) * 0.3
      base = Math.max(8, Math.min(20, base))
      const stable = Math.random() > 0.15
      mainWindow.webContents.send('scale:weight', {
        weightGr: parseFloat(base.toFixed(2)),
        stable,
        timestamp: new Date().toISOString()
      })
    }, 1500)
    mainWindow.webContents.send('scale:status', { connected: true, port: 'MOCK' })
    return { success: true }
  })

  ipcMain.handle('scale:stop-mock', () => {
    if (interval) {
      clearInterval(interval)
      interval = null
    }
    mainWindow.webContents.send('scale:status', { connected: false, port: null })
    return { success: true }
  })

  // TODO (backend dev): Aşağıdaki handler'ları RS232 bağlantısı için implemente edin
  // ipcMain.handle('scale:connect', async (_, port: string) => { ... })
  // ipcMain.handle('scale:disconnect', async () => { ... })
  // ipcMain.handle('scale:list-ports', async () => { ... })
}
