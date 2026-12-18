import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { version } from '../package.json';
import './styles/tailwind.css';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

console.info(
  `%cMDR / Neural Interface\n%cPortfolio v${version}\n%cDesigned & developed by Matteo De Rinaldis`,
  'color: #9bdad7; font-weight: 600;',
  'color: #e8eded;',
  'color: #a7b2b2;',
);

const root = ReactDOM.createRoot(rootElement);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
