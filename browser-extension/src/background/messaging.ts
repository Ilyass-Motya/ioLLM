// Background script messaging utilities
export interface Message {
  type: string;
  payload?: any;
}

export class MessageHandler {
  static sendMessage(message: Message): Promise<any> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, resolve);
    });
  }

  static onMessage(callback: (message: Message) => void): void {
    chrome.runtime.onMessage.addListener(callback);
  }
}
