import { useState, useEffect, useCallback } from 'react';
import { createToaster } from '@chakra-ui/react';

// Local storage keys for draft saving
const DRAFT_KEYS = {
  PROFILE: 'profile-edit-draft',
  PROFESSIONAL: 'professional-edit-draft', 
  CHILD: 'child-edit-draft',
  CERTIFICATION: 'certification-upload-draft'
} as const;

// UX Enhancement hooks for better user experience

export const useFormDrafts = <T extends Record<string, any>>(
  key: keyof typeof DRAFT_KEYS,
  initialData?: T
) => {
  const storageKey = DRAFT_KEYS[key];
  
  // Load draft from localStorage on mount
  const [draftData, setDraftData] = useState<T | null>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  
  // Save draft to localStorage
  const saveDraft = useCallback((data: T) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setDraftData(data);
    } catch (error) {
      console.warn('Failed to save draft:', error);
    }
  }, [storageKey]);
  
  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
      setDraftData(null);
    } catch (error) {
      console.warn('Failed to clear draft:', error);
    }
  }, [storageKey]);
  
  // Check if there's unsaved changes
  const hasDraft = draftData !== null;
  
  // Restore draft data merged with initial data
  const getDraftOrInitial = useCallback((): T => {
    if (draftData && initialData) {
      return { ...initialData, ...draftData };
    }
    return draftData || initialData || ({} as T);
  }, [draftData, initialData]);
  
  return {
    hasDraft,
    draftData,
    saveDraft,
    clearDraft,
    getDraftOrInitial
  };
};

export const useLoadingStates = () => {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  
  const setLoading = useCallback((key: string, isLoading: boolean) => {
    setLoadingStates(prev => ({ ...prev, [key]: isLoading }));
  }, []);
  
  const isLoading = useCallback((key: string) => {
    return loadingStates[key] || false;
  }, [loadingStates]);
  
  const hasAnyLoading = Object.values(loadingStates).some(Boolean);
  
  return {
    setLoading,
    isLoading,
    hasAnyLoading,
    loadingStates
  };
};

const toaster = createToaster({
  placement: 'top-end',
});

export const useSuccessToasts = () => {
  const showSuccess = useCallback((message: string, title?: string) => {
    toaster.create({
      title: title || "操作成功",
      description: message,
      status: "success",
      duration: 3000
    });
  }, []);
  
  const showError = useCallback((message: string, title?: string) => {
    toaster.create({
      title: title || "操作失败",
      description: message,
      status: "error", 
      duration: 5000
    });
  }, []);
  
  const showWarning = useCallback((message: string, title?: string) => {
    toaster.create({
      title: title || "注意",
      description: message,
      status: "warning",
      duration: 4000
    });
  }, []);
  
  const showInfo = useCallback((message: string, title?: string) => {
    toaster.create({
      title: title || "提示",
      description: message,
      status: "info",
      duration: 3000
    });
  }, []);
  
  return {
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};

export const useUnsavedChangesWarning = (hasChanges: boolean) => {
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasChanges) {
        event.preventDefault();
        event.returnValue = '您有未保存的更改，确定要离开吗？';
        return '您有未保存的更改，确定要离开吗？';
      }
    };
    
    if (hasChanges) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [hasChanges]);
};

export const useConfirmDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
  } | null>(null);
  
  const showConfirm = useCallback((options: {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
  }) => {
    setConfig(options);
    setIsOpen(true);
  }, []);
  
  const handleConfirm = useCallback(() => {
    if (config) {
      config.onConfirm();
    }
    setIsOpen(false);
    setConfig(null);
  }, [config]);
  
  const handleCancel = useCallback(() => {
    if (config?.onCancel) {
      config.onCancel();
    }
    setIsOpen(false);
    setConfig(null);
  }, [config]);
  
  return {
    isOpen,
    config,
    showConfirm,
    handleConfirm,
    handleCancel
  };
};

export const useResponsiveBreakpoints = () => {
  const [windowSize, setWindowSize] = useState(() => {
    if (typeof window !== 'undefined') {
      return {
        width: window.innerWidth,
        height: window.innerHeight
      };
    }
    return { width: 1024, height: 768 }; // Default for SSR
  });
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const breakpoints = {
    isMobile: windowSize.width < 768,
    isTablet: windowSize.width >= 768 && windowSize.width < 1024,
    isDesktop: windowSize.width >= 1024,
    isLargeScreen: windowSize.width >= 1440
  };
  
  return {
    windowSize,
    ...breakpoints
  };
};

// Auto-save hook for forms
export const useAutoSave = <T extends Record<string, any>>(
  data: T,
  saveFn: (data: T) => void,
  delay: number = 2000
) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  useEffect(() => {
    if (!data || Object.keys(data).length === 0) return;
    
    setIsSaving(true);
    const timeoutId = setTimeout(() => {
      saveFn(data);
      setIsSaving(false);
      setLastSaved(new Date());
    }, delay);
    
    return () => clearTimeout(timeoutId);
  }, [data, saveFn, delay]);
  
  return {
    isSaving,
    lastSaved
  };
};

// Network status detection
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof navigator !== 'undefined') {
      return navigator.onLine;
    }
    return true;
  });
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  return { isOnline };
};