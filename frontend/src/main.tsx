import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Acceso from './Acceso'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Acceso>
      <App />
    </Acceso>
  </React.StrictMode>,
)