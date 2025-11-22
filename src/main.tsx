import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css' // 保留这个引用，即使是空的，防止报错

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
