import { useEffect, useState } from 'react';
import {
  getBookmarkedEventIds,
  subscribeToBookmarks,
} from '../services/storage';

function useBookmarks() {
  const [bookmarkIds, setBookmarkIds] = useState(getBookmarkedEventIds);

  useEffect(() => {
    const refreshBookmarks = () => setBookmarkIds(getBookmarkedEventIds());
    const unsubscribe = subscribeToBookmarks(refreshBookmarks);
    refreshBookmarks();
    return unsubscribe;
  }, []);

  return bookmarkIds;
}

export default useBookmarks;
