import { Bookmark, Folder, SortOption, SortOrder } from '../types';

export function filterBookmarks(
  bookmarks: Bookmark[],
  folderId: string | null,
  tags: string[],
  search: string,
): Bookmark[] {
  let result = [...bookmarks];

  if (folderId !== null) {
    result = result.filter((b) => b.folderId === folderId);
  }

  if (tags.length > 0) {
    result = result.filter((b) => tags.some((t) => b.tags.includes(t)));
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }

  return result;
}

export function sortBookmarks(
  bookmarks: Bookmark[],
  option: SortOption,
  order: SortOrder,
): Bookmark[] {
  const sorted = [...bookmarks].sort((a, b) => {
    let cmp = 0;
    if (option === 'createdAt') {
      cmp = a.createdAt - b.createdAt;
    } else if (option === 'title') {
      cmp = a.title.localeCompare(b.title);
    } else if (option === 'url') {
      cmp = a.url.localeCompare(b.url);
    }
    return order === 'asc' ? cmp : -cmp;
  });

  return sorted;
}

export function getFoldersByParent(folders: Folder[]): Map<string | null, Folder[]> {
  const map = new Map<string | null, Folder[]>();
  for (const f of folders) {
    const key = f.parentId;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(f);
  }
  return map;
}

export function getAllTags(bookmarks: Bookmark[]): string[] {
  const tagSet = new Set<string>();
  for (const b of bookmarks) {
    for (const t of b.tags) {
      tagSet.add(t);
    }
  }
  return Array.from(tagSet).sort();
}
