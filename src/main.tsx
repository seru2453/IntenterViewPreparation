import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import OAuthConsent from './OAuthConsent'
import './index.css'
import '../styles.css'

const Page = /\/oauth\/consent\/?$/.test(window.location.pathname) ? OAuthConsent : App

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
)
