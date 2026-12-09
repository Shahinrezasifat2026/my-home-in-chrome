import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../context/ThemeContext';
import { BookmarkProvider } from '../context/BookmarkContext';
import { NewTab } from './NewTab';
import '../styles.css';

const root = createRoot(document.getElementById('root')!);
root.render(
  <ThemeProvider>
    <BookmarkProvider>
      <NewTab />
    </BookmarkProvider>
  </ThemeProvider>,
);
