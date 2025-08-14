/**
 * Persistence service for managing local storage of analysis data
 */

import type { MultimodalAnalysisResult } from './multimodalAnalysisService';
import type { AnalysisFile } from '@/stores/multimodalAnalysisStore';

const STORAGE_KEYS = {
  ANALYSIS_HISTORY: 'multimodal-analysis-history',
  CURRENT_SESSION: 'multimodal-current-session',
  TEMP_FILES: 'multimodal-temp-files',
  USER_PREFERENCES: 'multimodal-user-preferences',
} as const;

interface SessionData {
  analysisId?: string;
  uploadedFiles: AnalysisFile[];
  contextInfo: Record<string, any>;
  startedAt: string;
}

interface UserPreferences {
  autoSave: boolean;
  maxHistoryItems: number;
  defaultUploadLocation: string;
  notificationSettings: {
    browser: boolean;
    sound: boolean;
  };
}

class PersistenceService {
  private static defaultPreferences: UserPreferences = {
    autoSave: true,
    maxHistoryItems: 50,
    defaultUploadLocation: 'local',
    notificationSettings: {
      browser: true,
      sound: false,
    },
  };

  /**
   * Save analysis result to history
   */
  static saveAnalysisToHistory(analysis: MultimodalAnalysisResult): void {
    try {
      const history = this.getAnalysisHistory();
      const updatedHistory = [analysis, ...history];
      
      // Limit history size
      const preferences = this.getUserPreferences();
      const limitedHistory = updatedHistory.slice(0, preferences.maxHistoryItems);
      
      localStorage.setItem(
        STORAGE_KEYS.ANALYSIS_HISTORY,
        JSON.stringify(limitedHistory)
      );
    } catch (error) {
      console.error('Failed to save analysis to history:', error);
    }
  }

  /**
   * Get analysis history from storage
   */
  static getAnalysisHistory(): MultimodalAnalysisResult[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ANALYSIS_HISTORY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get analysis history:', error);
      return [];
    }
  }

  /**
   * Clear analysis history
   */
  static clearAnalysisHistory(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.ANALYSIS_HISTORY);
    } catch (error) {
      console.error('Failed to clear analysis history:', error);
    }
  }

  /**
   * Save current session data
   */
  static saveCurrentSession(sessionData: SessionData): void {
    try {
      const dataWithTimestamp = {
        ...sessionData,
        lastSaved: new Date().toISOString(),
      };
      
      localStorage.setItem(
        STORAGE_KEYS.CURRENT_SESSION,
        JSON.stringify(dataWithTimestamp)
      );
    } catch (error) {
      console.error('Failed to save current session:', error);
    }
  }

  /**
   * Get current session data
   */
  static getCurrentSession(): (SessionData & { lastSaved?: string }) | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
      if (!stored) return null;

      const sessionData = JSON.parse(stored);
      
      // Check if session is too old (more than 24 hours)
      if (sessionData.lastSaved) {
        const lastSaved = new Date(sessionData.lastSaved);
        const now = new Date();
        const hoursDiff = (now.getTime() - lastSaved.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
          this.clearCurrentSession();
          return null;
        }
      }

      return sessionData;
    } catch (error) {
      console.error('Failed to get current session:', error);
      return null;
    }
  }

  /**
   * Clear current session data
   */
  static clearCurrentSession(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
    } catch (error) {
      console.error('Failed to clear current session:', error);
    }
  }

  /**
   * Save temporary files (for recovery)
   */
  static saveTempFiles(files: AnalysisFile[]): void {
    try {
      const tempData = {
        files,
        timestamp: new Date().toISOString(),
      };
      
      localStorage.setItem(
        STORAGE_KEYS.TEMP_FILES,
        JSON.stringify(tempData)
      );
    } catch (error) {
      console.error('Failed to save temp files:', error);
    }
  }

  /**
   * Get temporary files
   */
  static getTempFiles(): AnalysisFile[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.TEMP_FILES);
      if (!stored) return [];

      const tempData = JSON.parse(stored);
      
      // Check if temp files are too old (more than 1 hour)
      if (tempData.timestamp) {
        const timestamp = new Date(tempData.timestamp);
        const now = new Date();
        const hoursDiff = (now.getTime() - timestamp.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff > 1) {
          this.clearTempFiles();
          return [];
        }
      }

      return tempData.files || [];
    } catch (error) {
      console.error('Failed to get temp files:', error);
      return [];
    }
  }

  /**
   * Clear temporary files
   */
  static clearTempFiles(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.TEMP_FILES);
    } catch (error) {
      console.error('Failed to clear temp files:', error);
    }
  }

  /**
   * Get user preferences
   */
  static getUserPreferences(): UserPreferences {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      if (!stored) return this.defaultPreferences;

      const preferences = JSON.parse(stored);
      return { ...this.defaultPreferences, ...preferences };
    } catch (error) {
      console.error('Failed to get user preferences:', error);
      return this.defaultPreferences;
    }
  }

  /**
   * Save user preferences
   */
  static saveUserPreferences(preferences: Partial<UserPreferences>): void {
    try {
      const current = this.getUserPreferences();
      const updated = { ...current, ...preferences };
      
      localStorage.setItem(
        STORAGE_KEYS.USER_PREFERENCES,
        JSON.stringify(updated)
      );
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    }
  }

  /**
   * Check storage quota and clean up if needed
   */
  static checkStorageQuota(): void {
    try {
      // Estimate storage usage
      let totalSize = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length;
        }
      }

      // If storage is getting full (>4MB), clean up old data
      const quotaMB = 5;
      const currentMB = totalSize / (1024 * 1024);
      
      if (currentMB > quotaMB * 0.8) {
        console.warn('Storage quota approaching, cleaning up old data');
        
        // Remove oldest analysis history items
        const history = this.getAnalysisHistory();
        if (history.length > 20) {
          const reducedHistory = history.slice(0, 20);
          localStorage.setItem(
            STORAGE_KEYS.ANALYSIS_HISTORY,
            JSON.stringify(reducedHistory)
          );
        }
        
        // Clear old temp files
        this.clearTempFiles();
      }
    } catch (error) {
      console.error('Failed to check storage quota:', error);
    }
  }

  /**
   * Export all data for backup
   */
  static exportData(): string {
    try {
      const exportData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        data: {
          history: this.getAnalysisHistory(),
          preferences: this.getUserPreferences(),
          currentSession: this.getCurrentSession(),
        },
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      return '';
    }
  }

  /**
   * Import data from backup
   */
  static importData(jsonData: string): boolean {
    try {
      const importData = JSON.parse(jsonData);
      
      if (!importData.data) {
        throw new Error('Invalid import format');
      }

      // Import history
      if (importData.data.history) {
        localStorage.setItem(
          STORAGE_KEYS.ANALYSIS_HISTORY,
          JSON.stringify(importData.data.history)
        );
      }

      // Import preferences
      if (importData.data.preferences) {
        localStorage.setItem(
          STORAGE_KEYS.USER_PREFERENCES,
          JSON.stringify(importData.data.preferences)
        );
      }

      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Clear all stored data
   */
  static clearAllData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Failed to clear all data:', error);
    }
  }
}

export { PersistenceService };
export type { SessionData, UserPreferences };