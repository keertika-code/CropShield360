import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppProvider } from './context/AppContext.jsx';
import './styles/index.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

const isReset = window.location.pathname.startsWith('/reset-password');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isReset ? (
      <ResetPassword />
    ) : (
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <AppProvider>
              <App />
            </AppProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    )}
  </React.StrictMode>
);
