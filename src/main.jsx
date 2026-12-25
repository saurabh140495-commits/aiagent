import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/animations.css'
import './styles/base.css'
import './styles/marketing.css'
import './styles/dashboard.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
)
