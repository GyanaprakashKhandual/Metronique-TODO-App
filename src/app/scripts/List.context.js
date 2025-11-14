/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

/**
 * List Context - Manages global list dropdown state
 * Production-level state management for list components
 */

const ListContext = createContext(null);

export const useList = () => {
  const context = useContext(ListContext);
  if (!context) {
    throw new Error('useList must be used within ListProvider');
  }
  return context;
};

export const ListProvider = ({ children }) => {
  const [activeListId, setActiveListId] = useState(null);
  const listRefs = useRef(new Map());

  // Register a list instance
  const registerList = useCallback((id, ref) => {
    listRefs.current.set(id, ref);
    return () => listRefs.current.delete(id);
  }, []);

  // Close all lists except the specified one
  const closeOtherLists = useCallback((exceptId) => {
    listRefs.current.forEach((ref, id) => {
      if (id !== exceptId && ref.current?.close) {
        ref.current.close();
      }
    });
  }, []);

  // Set active list
  const setActiveList = useCallback((id) => {
    setActiveListId(id);
    if (id) {
      closeOtherLists(id);
    }
  }, [closeOtherLists]);

  // Close all lists
  const closeAllLists = useCallback(() => {
    listRefs.current.forEach((ref) => {
      if (ref.current?.close) {
        ref.current.close();
      }
    });
    setActiveListId(null);
  }, []);

  // Global click handler
  useEffect(() => {
    const handleGlobalClick = (event) => {
      const isClickInsideList = Array.from(listRefs.current.values()).some((ref) => {
        return ref.current?.contains?.(event.target);
      });

      if (!isClickInsideList) {
        closeAllLists();
      }
    };

    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, [closeAllLists]);

  const value = {
    activeListId,
    setActiveList,
    registerList,
    closeOtherLists,
    closeAllLists,
  };

  return (
    <ListContext.Provider value={value}>
      {children}
    </ListContext.Provider>
  );
};

/**
 * Custom Hook: useFetchListOptions
 * Handles data fetching from various sources (API, JSON, Objects)
 */
export const useFetchListOptions = (options, apiUrl, apiConfig = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      // If options are provided directly, use them
      if (options && Array.isArray(options)) {
        setData(options);
        return;
      }

      // If API URL is provided, fetch from API
      if (apiUrl) {
        setLoading(true);
        setError(null);

        try {
          const response = await fetch(apiUrl, {
            method: apiConfig.method || 'GET',
            headers: {
              'Content-Type': 'application/json',
              ...apiConfig.headers,
            },
            ...apiConfig,
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const result = await response.json();
          
          // Handle different API response structures
          const fetchedData = apiConfig.dataPath
            ? apiConfig.dataPath.split('.').reduce((obj, key) => obj?.[key], result)
            : result;

          setData(Array.isArray(fetchedData) ? fetchedData : []);
        } catch (err) {
          setError(err.message);
          setData([]);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [options, apiUrl, JSON.stringify(apiConfig)]);

  return { data, loading, error };
};

/**
 * Custom Hook: useSmartListPosition
 * Enterprise-level positioning logic - Auto-flip and boundary detection
 */
export const useSmartListPosition = (triggerRef, listRef, isOpen) => {
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 300,
    placement: 'bottom-left',
  });

  useEffect(() => {
    if (!isOpen || !triggerRef.current || !listRef.current) return;

    const calculatePosition = () => {
      const trigger = triggerRef.current.getBoundingClientRect();
      const list = listRef.current.getBoundingClientRect();
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

      // Available space in all directions
      const spaceAbove = trigger.top;
      const spaceBelow = viewport.height - trigger.bottom;
      const spaceLeft = trigger.left;
      const spaceRight = viewport.width - trigger.right;

      const listHeight = list.height || 300;
      const listWidth = Math.max(trigger.width, 200); // Min width 200px

      let top = trigger.bottom + scrollTop + 4; // 4px gap
      let left = trigger.left + scrollLeft;
      let placement = 'bottom-left';
      let maxHeight = Math.min(spaceBelow - 16, 400); // Max 400px or available space

      // VERTICAL POSITIONING - Auto flip
      if (spaceBelow < listHeight && spaceAbove > spaceBelow) {
        // Open upward
        top = trigger.top + scrollTop - listHeight - 4;
        placement = 'top-left';
        maxHeight = Math.min(spaceAbove - 16, 400);
      }

      // HORIZONTAL POSITIONING - Boundary detection
      if (left + listWidth > viewport.width + scrollLeft) {
        // Align to right edge of trigger
        left = trigger.right + scrollLeft - listWidth;
        placement = placement.replace('left', 'right');
      }

      // Ensure list doesn't go beyond left edge
      if (left < scrollLeft + 8) {
        left = scrollLeft + 8;
      }

      // Ensure list doesn't go beyond right edge
      if (left + listWidth > viewport.width + scrollLeft - 8) {
        left = viewport.width + scrollLeft - listWidth - 8;
      }

      // Ensure minimum height
      if (maxHeight < 100) {
        maxHeight = 100;
      }

      setPosition({
        top: Math.max(top, scrollTop + 8),
        left,
        width: listWidth,
        maxHeight,
        placement,
      });
    };

    // Initial calculation
    calculatePosition();

    // Recalculate on scroll and resize
    const handleRecalculate = () => {
      requestAnimationFrame(calculatePosition);
    };

    window.addEventListener('scroll', handleRecalculate, true);
    window.addEventListener('resize', handleRecalculate);

    return () => {
      window.removeEventListener('scroll', handleRecalculate, true);
      window.removeEventListener('resize', handleRecalculate);
    };
  }, [isOpen, triggerRef, listRef]);

  return position;
};

/**
 * Custom Hook: useListKeyboardNavigation
 * Handles all keyboard interactions for list
 */
export const useListKeyboardNavigation = ({
  isOpen,
  options,
  highlightedIndex,
  setHighlightedIndex,
  onSelect,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) => 
            prev < options.length - 1 ? prev + 1 : prev
          );
          break;

        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;

        case 'Home':
          e.preventDefault();
          setHighlightedIndex(0);
          break;

        case 'End':
          e.preventDefault();
          setHighlightedIndex(options.length - 1);
          break;

        case 'Enter':
        case ' ': // Space
          e.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < options.length) {
            onSelect(options[highlightedIndex]);
          }
          break;

        case 'Escape':
          e.preventDefault();
          onClose();
          break;

        case 'Tab':
          onClose();
          break;

        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, options, highlightedIndex, setHighlightedIndex, onSelect, onClose]);
};

export default ListContext;