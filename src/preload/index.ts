import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  scale: {
    onWeight: (
      callback: (data: { weightGr: number; stable: boolean; timestamp: string }) => void
    ) => {
      const listener = (
        _: Electron.IpcRendererEvent,
        data: { weightGr: number; stable: boolean; timestamp: string }
      ) => callback(data)
      ipcRenderer.on('scale:weight', listener)
      return () => ipcRenderer.removeListener('scale:weight', listener)
    },
    onStatus: (callback: (data: { connected: boolean; port: string | null }) => void) => {
      const listener = (
        _: Electron.IpcRendererEvent,
        data: { connected: boolean; port: string | null }
      ) => callback(data)
      ipcRenderer.on('scale:status', listener)
      return () => ipcRenderer.removeListener('scale:status', listener)
    },
    startMock: () => ipcRenderer.invoke('scale:start-mock'),
    stopMock: () => ipcRenderer.invoke('scale:stop-mock')
  },
  products: {
    list: () => ipcRenderer.invoke('products:list'),
    create: (data: unknown) => ipcRenderer.invoke('products:create', data),
    update: (id: string, data: unknown) => ipcRenderer.invoke('products:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('products:delete', id)
  },
  measurements: {
    save: (data: unknown) => ipcRenderer.invoke('measurements:save', data),
    list: (filters?: unknown) => ipcRenderer.invoke('measurements:list', filters)
  },
  reports: {
    export: (data: unknown) => ipcRenderer.invoke('reports:export', data)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (global fallback for dev without context isolation)
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
