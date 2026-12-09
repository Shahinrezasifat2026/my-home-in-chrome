import React from 'react';

export interface GoogleAppItem {
  id: string;
  label: string;
  url: string;
}

export const FAVOURITE_GOOGLE_APPS: GoogleAppItem[] = [
  { id: 'account', label: 'Account', url: 'https://myaccount.google.com' },
  { id: 'drive', label: 'Drive', url: 'https://drive.google.com' },
  { id: 'business', label: 'Business Profile', url: 'https://business.google.com' },
  { id: 'gmail', label: 'Gmail', url: 'https://mail.google.com' },
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com' },
  { id: 'maps', label: 'Maps', url: 'https://maps.google.com' },
  { id: 'meet', label: 'Meet', url: 'https://meet.google.com' },
  { id: 'search', label: 'Search', url: 'https://www.google.com' },
  { id: 'calendar', label: 'Calendar', url: 'https://calendar.google.com' },
];

export const MORE_GOOGLE_APPS: GoogleAppItem[] = [
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'news', label: 'News', url: 'https://news.google.com' },
  { id: 'photos', label: 'Photos', url: 'https://photos.google.com' },
  { id: 'translate', label: 'Translate', url: 'https://translate.google.com' },
  { id: 'vids', label: 'Vids', url: 'https://vids.google.com' },
  { id: 'sheets', label: 'Sheets', url: 'https://docs.google.com/spreadsheets' },
  { id: 'docs', label: 'Docs', url: 'https://docs.google.com/document' },
  { id: 'slides', label: 'Slides', url: 'https://docs.google.com/presentation' },
  { id: 'one', label: 'Google One', url: 'https://one.google.com' },
  { id: 'shopping', label: 'Shopping', url: 'https://shopping.google.com' },
  { id: 'play', label: 'Play', url: 'https://play.google.com' },
  { id: 'finance', label: 'Finance', url: 'https://www.google.com/finance' },
  { id: 'keep', label: 'Keep', url: 'https://keep.google.com' },
  { id: 'adcenter', label: 'My Ad Center', url: 'https://myadcenter.google.com' },
  { id: 'classroom', label: 'Classroom', url: 'https://classroom.google.com' },
  { id: 'chat', label: 'Chat', url: 'https://chat.google.com' },
  { id: 'earth', label: 'Earth', url: 'https://earth.google.com' },
  { id: 'saved', label: 'Saved', url: 'https://www.google.com/interests/saved' },
  { id: 'arts', label: 'Arts & Culture', url: 'https://artsandculture.google.com' },
  { id: 'ads', label: 'Google Ads', url: 'https://ads.google.com' },
  { id: 'merchant', label: 'Merchant Center', url: 'https://merchants.google.com' },
  { id: 'contacts', label: 'Contacts', url: 'https://contacts.google.com' },
  { id: 'travel', label: 'Travel', url: 'https://www.google.com/travel' },
  { id: 'forms', label: 'Forms', url: 'https://docs.google.com/forms' },
  { id: 'books', label: 'Books', url: 'https://books.google.com' },
  { id: 'webstore', label: 'Web Store', url: 'https://chromewebstore.google.com' },
  { id: 'passwords', label: 'Passwords', url: 'https://passwords.google.com' },
  { id: 'analytics', label: 'Analytics', url: 'https://analytics.google.com' },
  { id: 'blogger', label: 'Blogger', url: 'https://www.blogger.com' },
  { id: 'wallet', label: 'Wallet', url: 'https://wallet.google.com' },
  { id: 'notebooklm', label: 'NotebookLM', url: 'https://notebooklm.google.com' },
  { id: 'tasks', label: 'Tasks', url: 'https://tasks.google.com' },
  { id: 'scholar', label: 'Scholar', url: 'https://scholar.google.com' },
];

export const GoogleAppIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'account':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#219EBC" />
          <circle cx="12" cy="9" r="3.2" fill="#fff" />
          <path d="M6.5 18.2c1.3-2.3 3.3-3.4 5.5-3.4s4.2 1.1 5.5 3.4" fill="#fff" />
        </svg>
      );
    case 'drive':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#0066DA" d="M4.2 15.6L2.4 18.8c.4.7.9 1.2 1.6 1.6l3.2-5.5H4.2z" />
          <path fill="#00AC47" d="M12 4L4.2 15.6l3 5.2L15 7.2z" />
          <path fill="#EA4335" d="M19.8 15.6l-3 5.2c.7-.4 1.2-.9 1.6-1.6l1.8-3.2-.4-.4z" />
          <path fill="#00832D" d="M7.2 20.8h9.6l3-5.2H4.2z" />
          <path fill="#2684FC" d="M12 4l-3 5.2 7.8 11.6 3-5.2z" />
          <path fill="#FFBA00" d="M12 4l3 5.2h4.8L15 4z" />
        </svg>
      );
    case 'business':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="8" width="16" height="12" rx="2" fill="#4285F4" />
          <path d="M3 8l2-4h14l2 4H3z" fill="#7BAAF7" />
          <path d="M3 8a2 2 0 004 0h3a2 2 0 004 0h3a2 2 0 004 0H3z" fill="#3367D6" />
          <text x="15.5" y="17.5" fontSize="6.5" fontWeight="bold" fill="#fff">G</text>
        </svg>
      );
    case 'gmail':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M3 6.5v11a1.5 1.5 0 001.5 1.5H7v-8.3L3 7.7z" />
          <path fill="#34A853" d="M21 6.5v11a1.5 1.5 0 01-1.5 1.5H17v-8.3l4-3z" />
          <path fill="#FBBC05" d="M17 10.7V6l4-1.3v3z" />
          <path fill="#EA4335" d="M7 10.7L12 14.5l5-3.8V6l-5 3.8L7 6z" />
          <path fill="#C5221F" d="M3 7.7V6a1.5 1.5 0 012.4-1.2L7 6v4.7z" />
        </svg>
      );
    case 'gemini':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <defs>
            <linearGradient id="gemGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="50%" stopColor="#34A853" />
              <stop offset="100%" stopColor="#FBBC05" />
            </linearGradient>
          </defs>
          <path fill="url(#gemGrad)" d="M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10 5.5-.6 9.4-4.5 10-10z" />
        </svg>
      );
    case 'maps':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#1A73E8" d="M12 2a7 7 0 00-7 7c0 1.6.5 3.1 1.4 4.3L12 7l3.6-4.2A7 7 0 0012 2z" />
          <path fill="#EA4335" d="M12 2a7 7 0 00-5.6 2.8l3.2 3.8L12 7V2z" />
          <path fill="#FBBC04" d="M6.4 13.3L12 22l2.4-3.7-4.8-5z" />
          <path fill="#34A853" d="M15.6 2.8L12 7l-2.4 6.3 4.8 5L17.6 13.3A7 7 0 0015.6 2.8z" />
          <circle cx="12" cy="9" r="2.6" fill="#fff" />
        </svg>
      );
    case 'meet':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="2.5" y="6" width="13.5" height="12" rx="2.5" fill="#FFBA00" />
          <path d="M16 10l5.5-3.5v11L16 14z" fill="#EA4335" />
          <circle cx="9.2" cy="12" r="2.2" fill="#fff" />
        </svg>
      );
    case 'search':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
          <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H3v2.6C4.6 19.7 8 22 12 22z" />
          <path fill="#FBBC05" d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6z" />
          <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 3 14.7 2 12 2 8 2 4.6 4.3 3 7.6l3.3 2.6C7.1 7.8 9.4 6 12 6z" />
        </svg>
      );
    case 'calendar':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#4285F4" />
          <rect x="6" y="7" width="12" height="11" rx="1.5" fill="#fff" />
          <text x="12" y="15.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#1967D2">31</text>
        </svg>
      );
    case 'youtube':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000" />
          <path d="M10 9l5.5 3-5.5 3V9z" fill="#fff" />
        </svg>
      );
    case 'news':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="5" y="3" width="14" height="5" rx="1" fill="#EA4335" />
          <rect x="3" y="5" width="18" height="5" rx="1" fill="#FBBC05" />
          <rect x="2.5" y="7" width="19" height="13" rx="2" fill="#4285F4" />
          <text x="8" y="16" fontSize="7" fontWeight="bold" fill="#fff">G</text>
          <path d="M13 11.5h5M13 14h5M13 16.5h4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'photos':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#FBBC04" d="M12 12H5a3.5 3.5 0 013.5-3.5A3.5 3.5 0 0112 12z" />
          <path fill="#EA4335" d="M12 12V5a3.5 3.5 0 013.5 3.5A3.5 3.5 0 0112 12z" />
          <path fill="#4285F4" d="M12 12h7a3.5 3.5 0 01-3.5 3.5A3.5 3.5 0 0112 12z" />
          <path fill="#34A853" d="M12 12v7a3.5 3.5 0 01-3.5-3.5A3.5 3.5 0 0112 12z" />
        </svg>
      );
    case 'translate':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3" y="3" width="12" height="13" rx="2" fill="#4285F4" />
          <rect x="9" y="8" width="12" height="13" rx="2" fill="#D2E3FC" />
          <text x="9" y="12" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#fff">G</text>
          <text x="15" y="17.5" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#1967D2">文</text>
        </svg>
      );
    case 'vids':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3" y="5" width="14" height="14" rx="3" fill="#B388FF" />
          <rect x="6" y="4" width="15" height="16" rx="3" fill="#7C4DFF" />
          <path d="M11.5 9.5l5 2.5-5 2.5v-5z" fill="#fff" />
        </svg>
      );
    case 'sheets':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#34A853" d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
          <path fill="#A8DAB5" d="M14 2l5 5h-5V2z" />
          <rect x="7" y="10.5" width="10" height="7" rx="0.8" fill="none" stroke="#fff" strokeWidth="1.3" />
          <path d="M7 14h10M11 10.5v7" stroke="#fff" strokeWidth="1.3" />
        </svg>
      );
    case 'docs':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
          <path fill="#A1C2FA" d="M14 2l5 5h-5V2z" />
          <path d="M7.5 11.5h9M7.5 14.5h9M7.5 17.5h6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'slides':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#FBBC04" d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
          <path fill="#FDE293" d="M14 2l5 5h-5V2z" />
          <rect x="7" y="10.5" width="10" height="6.5" rx="0.8" fill="none" stroke="#fff" strokeWidth="1.4" />
        </svg>
      );
    case 'one':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#EA4335" d="M7.5 8.5l4-3.3v3.8l-2 1.6z" />
          <path fill="#FBBC04" d="M11.5 5.2l3 1.4V11l-3-2z" />
          <path fill="#4285F4" d="M11.5 9h3v7.5h-3z" />
          <path fill="#34A853" d="M11.5 16.5h3V20a1.5 1.5 0 01-3 0v-3.5z" />
        </svg>
      );
    case 'shopping':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M5 7h14l-1.5 13h-11z" />
          <path fill="#EA4335" d="M5 7l2 13h4V7z" />
          <path fill="#FBBC04" d="M11 7h8l-1 6h-7z" />
          <path fill="#34A853" d="M11 13h7l-.5 7H11z" />
          <path d="M9 7a3 3 0 016 0" fill="none" stroke="#4285F4" strokeWidth="1.8" />
        </svg>
      );
    case 'play':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M4 3.5v17l9-8.5z" />
          <path fill="#34A853" d="M4 3.5l9 8.5 3.5-3.3L6 2.8A1.3 1.3 0 004 3.5z" />
          <path fill="#FBBC04" d="M13 12l3.5-3.3 3.8 2.2a1.3 1.3 0 010 2.2l-3.8 2.2z" />
          <path fill="#EA4335" d="M4 20.5l9-8.5 3.5 3.3L6 21.2a1.3 1.3 0 01-2-.7z" />
        </svg>
      );
    case 'finance':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="16" rx="2.5" fill="#E6F4EA" />
          <path d="M3 16l5.5-4.5 3.5 2L21 6.5V20H3z" fill="#34A853" />
          <path d="M3 16l5.5-4.5 3.5 2L21 6.5" fill="none" stroke="#137333" strokeWidth="1.6" />
        </svg>
      );
    case 'keep':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="3" width="16" height="18" rx="3" fill="#FBBC04" />
          <path d="M12 6.5a3.5 3.5 0 00-2 6.4V15h4v-2.1a3.5 3.5 0 00-2-6.4z" fill="#fff" />
          <rect x="10" y="16.2" width="4" height="1.5" rx="0.7" fill="#fff" />
        </svg>
      );
    case 'adcenter':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="5.5" r="2" fill="#4285F4" />
          <rect x="7" y="9" width="10" height="4" rx="2" fill="#34A853" />
          <rect x="4.5" y="14.5" width="15" height="4.5" rx="2.2" fill="#FBBC04" />
        </svg>
      );
    case 'classroom':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3" y="4.5" width="18" height="15" rx="2" fill="#FBBC04" />
          <rect x="5" y="6.5" width="14" height="11" rx="1" fill="#1E8E3E" />
          <circle cx="12" cy="10.5" r="1.6" fill="#fff" />
          <path d="M9 15c.5-1.5 1.7-2.2 3-2.2s2.5.7 3 2.2" fill="#fff" />
        </svg>
      );
    case 'chat':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#34A853" d="M4 5h16a2 2 0 012 2v9a2 2 0 01-2 2H8l-4 3.5V7a2 2 0 012-2z" />
          <path d="M8.5 11.5c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'earth':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.5" fill="#4285F4" />
          <path d="M4.5 9c3.5-1.5 6.5.5 9 2.5s5 1.5 7 0" fill="none" stroke="#8AB4F8" strokeWidth="2.5" />
          <path d="M4 14.5c3.5-1.5 7 0 9.5 2s4.5 1.5 6.5.5" fill="none" stroke="#D2E3FC" strokeWidth="2" />
        </svg>
      );
    case 'saved':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path fill="#FBBC04" d="M6 3h12a1.5 1.5 0 011.5 1.5V21l-7.5-4.2L4.5 21V4.5A1.5 1.5 0 016 3z" />
          <text x="12" y="13" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#fff">G</text>
        </svg>
      );
    case 'arts':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.5" fill="#1A73E8" />
          <path d="M7 10l5-3.2L17 10H7zM7.5 11.5h9v1h-9zM8.5 12.5v4M12 12.5v4M15.5 12.5v4M7 16.5h10v1.3H7z" fill="#fff" stroke="#fff" strokeWidth="0.6" />
        </svg>
      );
    case 'ads':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path d="M12.5 4.5l6.2 12.4a2.2 2.2 0 11-4 2L8.5 6.5a2.2 2.2 0 114-2z" fill="#4285F4" />
          <path d="M10.5 6.5L5.3 16.9a2.2 2.2 0 104 2l5.2-10.4" fill="#FBBC04" />
          <circle cx="7.2" cy="17.8" r="2.2" fill="#34A853" />
        </svg>
      );
    case 'merchant':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="4" width="16" height="16" rx="2.5" fill="#4285F4" />
          <path d="M9 10l3.5-2.5L17 12l-4.5 4.5L9 13z" fill="#fff" />
          <circle cx="11.5" cy="10.5" r="0.9" fill="#4285F4" />
        </svg>
      );
    case 'contacts':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="7.5" r="3.5" fill="#4285F4" />
          <path d="M5.5 19.5c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5H5.5z" fill="#669DF6" />
        </svg>
      );
    case 'travel':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path d="M9 6V4.5A1.5 1.5 0 0110.5 3h3A1.5 1.5 0 0115 4.5V6" fill="none" stroke="#4285F4" strokeWidth="1.6" />
          <rect x="5" y="6" width="14" height="14" rx="2.5" fill="#EA4335" />
          <rect x="5" y="10" width="14" height="6" fill="#FBBC04" />
          <circle cx="12" cy="13" r="3.4" fill="#fff" />
          <text x="12" y="15.3" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#4285F4">G</text>
        </svg>
      );
    case 'forms':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="5" y="4" width="14" height="7" rx="3.5" fill="#7248B9" />
          <rect x="5" y="13" width="14" height="7" rx="3.5" fill="#8C64D0" />
          <circle cx="8.5" cy="7.5" r="1" fill="#fff" />
          <circle cx="8.5" cy="16.5" r="1" fill="#fff" />
          <path d="M11 7.5h5M11 16.5h5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'books':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="5" y="3.5" width="14" height="17" rx="2" fill="#039BE5" />
          <path d="M13.5 3.5v7l2-1.5 2 1.5v-7z" fill="#fff" />
          <path d="M7.5 8h4M7.5 11h3" stroke="#81D4FA" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'webstore':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="4" width="16" height="16" rx="2.5" fill="#F1F3F4" />
          <rect x="9.5" y="6" width="5" height="1.5" rx="0.7" fill="#5F6368" />
          <circle cx="12" cy="15.5" r="4.5" fill="#EA4335" />
          <path d="M12 11a4.5 4.5 0 014.5 4.5H12z" fill="#FBBC04" />
          <circle cx="12" cy="15.5" r="2" fill="#4285F4" stroke="#fff" strokeWidth="1" />
        </svg>
      );
    case 'passwords':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="8" cy="12" r="4" fill="none" stroke="#4285F4" strokeWidth="2.4" />
          <path d="M12 12h4" stroke="#FBBC04" strokeWidth="2.6" />
          <path d="M16 12h4.5M18 12v3M20 12v2.2" stroke="#34A853" strokeWidth="2.4" strokeLinecap="square" />
        </svg>
      );
    case 'analytics':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="14.5" width="3.5" height="5" rx="1.7" fill="#E37400" />
          <rect x="10.2" y="9.5" width="3.5" height="10" rx="1.7" fill="#F9AB00" />
          <rect x="16.5" y="4.5" width="3.5" height="15" rx="1.7" fill="#F9AB00" />
        </svg>
      );
    case 'blogger':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#FB8C00" />
          <path d="M9 7.5h4a2.5 2.5 0 012.5 2.5v.5a1 1 0 001 1H17a1.5 1.5 0 011.5 1.5v1.5A3.5 3.5 0 0115 18H9.5A2.5 2.5 0 017 15.5V9.5A2 2 0 019 7.5z" fill="#fff" />
          <rect x="10" y="10" width="3" height="1.5" rx="0.7" fill="#FB8C00" />
          <rect x="10" y="13.5" width="5" height="1.5" rx="0.7" fill="#FB8C00" />
        </svg>
      );
    case 'wallet':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <rect x="4" y="5" width="16" height="5" rx="2" fill="#34A853" />
          <rect x="4" y="7.5" width="16" height="5" rx="2" fill="#FBBC04" />
          <rect x="4" y="10" width="16" height="5" rx="2" fill="#EA4335" />
          <rect x="4" y="12" width="16" height="7" rx="2.5" fill="#4285F4" />
        </svg>
      );
    case 'notebooklm':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#E0E0E0" strokeWidth="0.6" />
          <path d="M6.5 15a5.5 5.5 0 0111 0M8.5 15a3.5 3.5 0 017 0M10.5 15a1.5 1.5 0 013 0" fill="none" stroke="#4285F4" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'tasks':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="#4285F4" />
          <path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'scholar':
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <path d="M12 4L3 9.5l9 5.5 9-5.5L12 4z" fill="#4285F4" />
          <circle cx="12" cy="15.5" r="4" fill="#8AB4F8" />
          <path d="M19.5 10.5v5" stroke="#4285F4" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg className="w-7 h-7" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="#219EBC" />
        </svg>
      );
  }
};
