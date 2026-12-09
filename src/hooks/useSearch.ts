import { useBookmarks } from '../context/BookmarkContext';

export function useSearch() {
  const { viewState, setViewState } = useBookmarks();

  const setSearchQuery = (query: string) => {
    setViewState((prev) => ({ ...prev, searchQuery: query }));
  };

  return {
    searchQuery: viewState.searchQuery,
    setSearchQuery,
  };
}
