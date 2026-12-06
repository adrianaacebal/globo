import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Router lab, Step 2: BrowserRouter reads the address bar. Only one, at the very top.
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
