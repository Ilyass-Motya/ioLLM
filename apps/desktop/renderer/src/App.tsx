import React, { useEffect, useState } from 'react';
import { AuthLayout } from './layouts/AuthLayout';
import { MainLayout } from './layouts/MainLayout';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication status
    const checkAuth = async () => {
      try {
        // TODO: Implement actual authentication check
        // For now, we'll simulate a check
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsAuthenticated(false); // Start with unauthenticated for demo
        setIsLoading(false);
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Handle menu actions from Electron
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onMenuAction((action: string) => {
        switch (action) {
          case 'new-chat':
            console.log('New chat requested');
            // TODO: Implement new chat functionality
            break;
          case 'open-workspace':
            console.log('Open workspace requested');
            // TODO: Implement workspace opening
            break;
          case 'about':
            window.electronAPI.showMessageBox({
              type: 'info',
              title: 'About ioLLM',
              message: 'ioLLM Desktop Application',
              detail: 'AI chat application with advanced features',
            });
            break;
        }
      });
    }
  }, []);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            animation: 'spin 1s linear infinite',
            borderRadius: '50%',
            height: '48px',
            width: '48px',
            border: '2px solid #3b82f6',
            borderTopColor: 'transparent',
            margin: '0 auto'
          }}></div>
          <p style={{ marginTop: '16px', color: '#6b7280' }}>Loading ioLLM...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      {isAuthenticated ? (
        <MainLayout />
      ) : (
        <AuthLayout onAuthSuccess={() => setIsAuthenticated(true)} />
      )}
    </div>
  );
};

export default App;
