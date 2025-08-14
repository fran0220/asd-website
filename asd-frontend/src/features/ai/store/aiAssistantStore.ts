import { create } from 'zustand';
import { AIAssistantState } from '../types';

interface AIAssistantStore extends AIAssistantState {
  // Actions
  setActiveThread: (threadId: string | null) => void;
  toggleSidebar: () => void;
  setSidebarWidth: (width: number) => void;
  setCreatingThread: (creating: boolean) => void;
  setDeletingThread: (threadId: string | null) => void;
  setSearchQuery: (query: string) => void;
  toggleThreadSelection: (threadId: string) => void;
  clearSelectedThreads: () => void;
  updateThreadFilter: (filter: Partial<AIAssistantState['threadFilter']>) => void;
  setThreadSort: (sort: AIAssistantState['threadSort']) => void;
  setExportingThreads: (exporting: boolean) => void;
  setImportingThreads: (importing: boolean) => void;
}

export const useAIAssistantStore = create<AIAssistantStore>((set) => ({
  // Initial state
  activeThreadId: null,
  sidebarCollapsed: false,
  sidebarWidth: 300,
  isCreatingThread: false,
  isDeletingThread: null,
  searchQuery: '',
  selectedThreads: new Set<string>(),
  threadFilter: {},
  threadSort: 'lastMessage',
  exportingThreads: false,
  importingThreads: false,

  // Actions
  setActiveThread: (threadId) => set({ activeThreadId: threadId }),
  
  toggleSidebar: () => set((state) => ({ 
    sidebarCollapsed: !state.sidebarCollapsed 
  })),
  
  setSidebarWidth: (width) => set({ sidebarWidth: Math.max(200, Math.min(500, width)) }),
  
  setCreatingThread: (creating) => set({ isCreatingThread: creating }),
  
  setDeletingThread: (threadId) => set({ isDeletingThread: threadId }),
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  toggleThreadSelection: (threadId) => set((state) => {
    const newSelection = new Set(state.selectedThreads);
    if (newSelection.has(threadId)) {
      newSelection.delete(threadId);
    } else {
      newSelection.add(threadId);
    }
    return { selectedThreads: newSelection };
  }),
  
  clearSelectedThreads: () => set({ selectedThreads: new Set<string>() }),
  
  updateThreadFilter: (filter) => set((state) => ({
    threadFilter: { ...state.threadFilter, ...filter }
  })),
  
  setThreadSort: (sort) => set({ threadSort: sort }),
  
  setExportingThreads: (exporting) => set({ exportingThreads: exporting }),
  
  setImportingThreads: (importing) => set({ importingThreads: importing }),
}));