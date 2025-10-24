// Chrome extension types
declare namespace chrome {
  namespace runtime {
    function sendMessage(message: any, responseCallback?: (response: any) => void): void;
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: (response?: any) => void) => void): void;
    };
  }

  namespace storage {
    namespace local {
      function get(keys: string[], callback: (result: any) => void): void;
      function set(items: any, callback?: () => void): void;
      function remove(keys: string[], callback?: () => void): void;
    }
  }
}
