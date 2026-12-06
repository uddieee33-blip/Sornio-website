import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { W09Chooser, W09Concept } from './w09';
import './styles.css';
import './dark-signature.css';

/**
 * W09 direction review lives on isolated routes so the current candidate is
 * untouched: /w09 is the chooser, /w09/a, /w09/b and /w09/c are the three
 * browser-rendered concepts.
 */
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const review = /^\/w09(?:\/(a|b|c))?$/.exec(path);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {review ? (review[1] ? <W09Concept id={review[1]} /> : <W09Chooser />) : <App />}
  </StrictMode>,
);
