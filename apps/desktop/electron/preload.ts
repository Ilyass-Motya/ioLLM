import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // App info
  getVersion: () => ipcRenderer.invoke('app-version'),
  getName: () => ipcRenderer.invoke('app-name'),

  // Menu actions
  onMenuAction: (callback: (action: string) => void) => {
    ipcRenderer.on('menu-new-chat', () => callback('new-chat'));
    ipcRenderer.on('menu-open-workspace', () => callback('open-workspace'));
    ipcRenderer.on('menu-about', () => callback('about'));
  },

  // Message box
  showMessageBox: (options: any) => ipcRenderer.invoke('show-message-box', options),

  // Remove all listeners
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },
});

// Type definitions for the exposed API
declare global {
  interface Window {
    electronAPI: {
      getVersion: () => Promise<string>;
      getName: () => Promise<string>;
      onMenuAction: (callback: (action: string) => void) => void;
      showMessageBox: (options: any) => Promise<any>;
      removeAllListeners: (channel: string) => void;
    };
  }
}
