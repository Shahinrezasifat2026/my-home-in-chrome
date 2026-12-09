export interface Bookmark {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  folderId: string | null;
  tags: string[];
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  order: number;
  createdAt: number;
}

export interface SearchEngine {
  id: string;
  name: string;
  url: string;
  icon: string;
  type?: 'basic' | 'adult';
}

export interface SocialShortcut {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

export interface KeyboardShortcut {
  id: string;
  keys: string;
  label: string;
  description: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  progress: number;
  deadlineDays: number;
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  updatedAt: number;
  order: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultView: 'grid' | 'list';
  searchEngines: SearchEngine[];
  activeSearchEngineId: string;
  socialShortcuts?: SocialShortcut[];
  passwordHash?: string;
  passwordSalt?: string;
  nonRemoveEnabled?: boolean;
  hasSeenWelcome?: boolean;
  adultMode?: boolean;
  adultSearchEngines?: SearchEngine[];
  activeAdultEngineId?: string;
  defaultFolderId?: string | null;
  keyboardShortcuts?: KeyboardShortcut[];
  profilePhoto?: string;
  profileName?: string;
}

export interface StorageData {
  folders: Folder[];
  bookmarks: Bookmark[];
  tasks: Task[];
  settings: AppSettings;
}

export type SortOption = 'createdAt' | 'title' | 'url';
export type SortOrder = 'asc' | 'desc';

export interface ViewState {
  selectedFolderId: string | null;
  selectedTags: string[];
  searchQuery: string;
  sortOption: SortOption;
  sortOrder: SortOrder;
  viewMode: 'grid' | 'list';
}
