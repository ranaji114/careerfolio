import React from 'react';
import { createRoot } from 'react-dom/client';
import TypingTutor from './TypingTutor.jsx';
import './typingTutor.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode><TypingTutor /></React.StrictMode>,
);
