import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../context/ThemeContext';
import { BookmarkProvider } from '../context/BookmarkContext';
import { Popup } from './Popup';
import '../styles.css';

const root = createRoot(document.getElementById('root')!);
root.render(
  <ThemeProvider>
    <BookmarkProvider>
      <Popup />
    </BookmarkProvider>
  </ThemeProvider>,
);
