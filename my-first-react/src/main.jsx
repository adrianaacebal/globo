import { BrowserRouter } from "react-router-dom";
<StrictMode>
 <BrowserRouter>
 <App />
 </BrowserRouter>
</StrictMode>

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './Home.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { BrowserRouter } from "react-router-dom";
<StrictMode>
 <BrowserRouter>
 <App />
 </BrowserRouter>
</StrictMode>
