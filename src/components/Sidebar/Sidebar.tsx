import React from 'react';
import { FolderTree } from '../FolderTree/FolderTree';

export function Sidebar() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto py-4">
        <FolderTree />
      </div>
    </div>
  );
}
