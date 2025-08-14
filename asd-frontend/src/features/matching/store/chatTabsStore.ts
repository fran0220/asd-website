import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { ChatTab, ChatTabsState } from '../types';

interface ChatTabsStoreState extends ChatTabsState {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const useChatTabsStore = create<ChatTabsStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        tabs: [],
        activeTabId: null,
        maxTabs: 5,
        isOpen: false,
        profileModalOpen: {},
        inviteSentStatus: {},

        setIsOpen: (isOpen: boolean) => 
          set({ isOpen }, false, 'setIsOpen'),

        setProfileModalOpen: (tabId, open) =>
          set(
            (state) => ({
              profileModalOpen: {
                ...state.profileModalOpen,
                [tabId]: open
              }
            }),
            false,
            'setProfileModalOpen'
          ),

        setInviteSent: (tabId, sent) =>
          set(
            (state) => ({
              inviteSentStatus: {
                ...state.inviteSentStatus,
                [tabId]: sent
              }
            }),
            false,
            'setInviteSent'
          ),

        addTab: (targetUser) => {
          const state = get();
          
          const existingTab = state.tabs.find(
            tab => tab.targetUserId === targetUser.id
          );

          if (existingTab) {
            set(
              {
                activeTabId: existingTab.id,
                isOpen: true
              },
              false,
              'activateExistingTab'
            );
            return;
          }

          if (state.tabs.length >= state.maxTabs) {
            const oldestTab = state.tabs[0];
            set(
              (state) => ({
                tabs: state.tabs.slice(1),
              }),
              false,
              'removeOldestTab'
            );
          }

          const newTabId = `chat-${targetUser.id}-${Date.now()}`;
          const newTab: ChatTab = {
            id: newTabId,
            targetUserId: targetUser.id,
            targetUserInfo: targetUser,
            isActive: false,
            unreadCount: 0,
            createdAt: new Date(),
          };

          set(
            (state) => ({
              tabs: [...state.tabs, newTab],
              activeTabId: newTabId,
              isOpen: true
            }),
            false,
            'addTab'
          );
        },

        removeTab: (tabId) => {
          const state = get();
          const tabIndex = state.tabs.findIndex(tab => tab.id === tabId);
          
          if (tabIndex === -1) return;

          const newTabs = state.tabs.filter(tab => tab.id !== tabId);
          let newActiveTabId = state.activeTabId;

          if (state.activeTabId === tabId) {
            if (newTabs.length > 0) {
              const nextIndex = Math.min(tabIndex, newTabs.length - 1);
              newActiveTabId = newTabs[nextIndex]?.id || null;
            } else {
              newActiveTabId = null;
            }
          }

          // Clean up modal and invite state for removed tab
          const newProfileModalOpen = { ...state.profileModalOpen };
          const newInviteSentStatus = { ...state.inviteSentStatus };
          delete newProfileModalOpen[tabId];
          delete newInviteSentStatus[tabId];

          set(
            {
              tabs: newTabs,
              activeTabId: newActiveTabId,
              isOpen: newTabs.length > 0,
              profileModalOpen: newProfileModalOpen,
              inviteSentStatus: newInviteSentStatus
            },
            false,
            'removeTab'
          );
        },

        switchTab: (tabId) => {
          const state = get();
          const tab = state.tabs.find(t => t.id === tabId);
          
          if (tab) {
            set(
              {
                activeTabId: tabId,
                isOpen: true
              },
              false,
              'switchTab'
            );
          }
        },

        updateUnreadCount: (tabId, count) => {
          set(
            (state) => ({
              tabs: state.tabs.map(tab =>
                tab.id === tabId
                  ? { ...tab, unreadCount: Math.max(0, count) }
                  : tab
              )
            }),
            false,
            'updateUnreadCount'
          );
        },

        clearAllTabs: () => {
          set(
            {
              tabs: [],
              activeTabId: null,
              isOpen: false,
              profileModalOpen: {},
              inviteSentStatus: {}
            },
            false,
            'clearAllTabs'
          );
        },
      }),
      {
        name: 'chat-tabs-storage',
        partialize: (state) => ({
          tabs: state.tabs,
          activeTabId: state.activeTabId,
        }),
      }
    ),
    { name: 'ChatTabsStore' }
  )
);