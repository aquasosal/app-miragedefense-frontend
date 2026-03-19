import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Temporarily disabled security initialization for debugging
// import { security } from './utils/security'
// security.init();

console.log('Main.tsx loaded successfully!');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
