import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
// 1. Import the Provider
import { Web3Provider } from './context/Web3Context' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* 2. Wrap the App component */}
    <Web3Provider>
      <App />
    </Web3Provider>
  </StrictMode>,
)





// createRoot(document.getElementById('root')).render(
//  
//     <App />
//   ,
// )
