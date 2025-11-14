'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

/**
 * Dropdown Context - Manages global dropdown state and logic
 * Production-level state management for complex dropdown scenarios
 */

const DropdownContext = createContext(null);

export const useDropdown = () => {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error('useDropdown must be used within DropdownProvider');
  }
  return context;
};

export const DropdownProvider = ({ children }) => {
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const dropdownRefs = useRef(new Map());

  // Register a dropdown instance
  const registerDropdown = useCallback((id, ref) => {
    dropdownRefs.current.set(id, ref);
    return () => dropdownRefs.current.delete(id);
  }, []);

  // Close all dropdowns except the specified one
  const closeOtherDropdowns = useCallback((exceptId) => {
    dropdownRefs.current.forEach((ref, id) => {
      if (id !== exceptId && ref.current?.close) {
        ref.current.close();
      }
    });
  }, []);

  // Set active dropdown
  const setActiveDropdown = useCallback((id) => {
    setActiveDropdownId(id);
    if (id) {
      closeOtherDropdowns(id);
    }
  }, [closeOtherDropdowns]);

  // Close all dropdowns
  const closeAllDropdowns = useCallback(() => {
    dropdownRefs.current.forEach((ref) => {
      if (ref.current?.close) {
        ref.current.close();
      }
    });
    setActiveDropdownId(null);
  }, []);

  // Global click handler
  useEffect(() => {
    const handleGlobalClick = (event) => {
      const isClickInsideDropdown = Array.from(dropdownRefs.current.values()).some((ref) => {
        return ref.current?.contains?.(event.target);
      });

      if (!isClickInsideDropdown) {
        closeAllDropdowns();
      }
    };

    document.addEventListener('mousedown', handleGlobalClick);
    return () => document.removeEventListener('mousedown', handleGlobalClick);
  }, [closeAllDropdowns]);

  const value = {
    activeDropdownId,
    setActiveDropdown,
    registerDropdown,
    closeOtherDropdowns,
    closeAllDropdowns,
  };

  return (
    <DropdownContext.Provider value={value}>
      {children}
    </DropdownContext.Provider>
  );
};

/**
 * Custom Hook: useFetchOptions
 * Handles data fetching from various sources (API, JSON, Objects)
 */
export const useFetchOptions = (options, apiUrl, apiConfig = {}) => {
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
            ? result[apiConfig.dataPath]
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
  }, [options, apiUrl, apiConfig]);

  return { data, loading, error };
};

/**
 * Custom Hook: useSmartPosition
 * Calculates optimal dropdown position to stay within viewport
 * Enterprise-level positioning logic
 */
export const useSmartPosition = (triggerRef, dropdownRef, isOpen) => {
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    placement: 'bottom', // 'bottom', 'top', 'bottom-left', 'bottom-right', etc.
  });

  useEffect(() => {
    if (!isOpen || !triggerRef.current || !dropdownRef.current) return;

    const calculatePosition = () => {
      const trigger = triggerRef.current.getBoundingClientRect();
      const dropdown = dropdownRef.current.getBoundingClientRect();
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

      // Calculate available space in all directions
      const spaceAbove = trigger.top;
      const spaceBelow = viewport.height - trigger.bottom;
      const spaceLeft = trigger.left;
      const spaceRight = viewport.width - trigger.right;

      const dropdownHeight = dropdown.height || 300; // Default max height
      const dropdownWidth = trigger.width;

      let top = trigger.bottom + scrollTop;
      let left = trigger.left + scrollLeft;
      let placement = 'bottom';

      // Vertical positioning
      if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
        // Open upward
        top = trigger.top + scrollTop - dropdownHeight;
        placement = 'top';
      }

      // Horizontal positioning (handle overflow)
      if (left + dropdownWidth > viewport.width) {
        // Align to right edge
        left = trigger.right + scrollLeft - dropdownWidth;
        placement += '-right';
      } else if (left < 0) {
        // Align to left edge
        left = scrollLeft;
        placement += '-left';
      }

      // Ensure dropdown doesn't go beyond viewport
      if (left < scrollLeft) left = scrollLeft + 8;
      if (left + dropdownWidth > viewport.width + scrollLeft) {
        left = viewport.width + scrollLeft - dropdownWidth - 8;
      }

      setPosition({
        top: Math.max(top, scrollTop + 8),
        left,
        width: dropdownWidth,
        placement,
      });
    };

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
  }, [isOpen, triggerRef, dropdownRef]);

  return position;
};

/**
 * Custom Hook: useKeyboardNavigation
 * Handles all keyboard interactions
 */
export const useKeyboardNavigation = ({
  isOpen,
  options,
  highlightedIndex,
  setHighlightedIndex,
  onSelect,
  onClose,
  searchable,
  searchInputRef,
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
          // Focus search input if searchable and key is alphanumeric
          if (searchable && searchInputRef?.current && /^[a-zA-Z0-9]$/.test(e.key)) {
            searchInputRef.current.focus();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, options, highlightedIndex, setHighlightedIndex, onSelect, onClose, searchable, searchInputRef]);
};

export default DropdownContext;