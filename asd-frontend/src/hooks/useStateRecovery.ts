import { useEffect, useCallback } from 'react';
import { useMultimodalAnalysisStore } from '@/stores/multimodalAnalysisStore';
import { PersistenceService } from '@/services/persistenceService';
import type { SessionData } from '@/services/persistenceService';

interface RecoveryOptions {
  autoRecover: boolean;
  showRecoveryPrompt: boolean;
  maxRecoveryAge: number; // in hours
}

interface RecoveryResult {
  hasRecoverableData: boolean;
  sessionAge?: number; // in hours
  fileCount?: number;
  analysisId?: string;
}

const DEFAULT_OPTIONS: RecoveryOptions = {
  autoRecover: true,
  showRecoveryPrompt: true,
  maxRecoveryAge: 24,
};

/**
 * Hook for managing state recovery from browser storage
 */
export function useStateRecovery(options: Partial<RecoveryOptions> = {}) {
  const config = { ...DEFAULT_OPTIONS, ...options };
  
  const {
    setCurrentAnalysisId,
    addUploadedFile,
    updateContextInfo,
    clearUploadedFiles,
    clearContextInfo,
    uploadedFiles,
    contextInfo,
    currentAnalysisId,
  } = useMultimodalAnalysisStore();

  /**
   * Check if there's recoverable session data
   */
  const checkRecoverableData = useCallback((): RecoveryResult => {
    const sessionData = PersistenceService.getCurrentSession();
    
    if (!sessionData) {
      return { hasRecoverableData: false };
    }

    const sessionAge = sessionData.lastSaved 
      ? (Date.now() - new Date(sessionData.lastSaved).getTime()) / (1000 * 60 * 60)
      : 0;

    // Check if session is too old
    if (sessionAge > config.maxRecoveryAge) {
      PersistenceService.clearCurrentSession();
      return { hasRecoverableData: false };
    }

    return {
      hasRecoverableData: true,
      sessionAge,
      fileCount: sessionData.uploadedFiles?.length || 0,
      analysisId: sessionData.analysisId,
    };
  }, [config.maxRecoveryAge]);

  /**
   * Recover session data
   */
  const recoverSession = useCallback((): boolean => {
    try {
      const sessionData = PersistenceService.getCurrentSession();
      
      if (!sessionData) {
        return false;
      }

      // Clear current state first
      clearUploadedFiles();
      clearContextInfo();

      // Restore analysis ID
      if (sessionData.analysisId) {
        setCurrentAnalysisId(sessionData.analysisId);
      }

      // Restore uploaded files
      if (sessionData.uploadedFiles && sessionData.uploadedFiles.length > 0) {
        sessionData.uploadedFiles.forEach(file => {
          addUploadedFile(file);
        });
      }

      // Restore context info
      if (sessionData.contextInfo && Object.keys(sessionData.contextInfo).length > 0) {
        updateContextInfo(sessionData.contextInfo);
      }

      console.log('Session recovered successfully');
      return true;
    } catch (error) {
      console.error('Failed to recover session:', error);
      return false;
    }
  }, [setCurrentAnalysisId, addUploadedFile, updateContextInfo, clearUploadedFiles, clearContextInfo]);

  /**
   * Save current session
   */
  const saveCurrentSession = useCallback(() => {
    try {
      const sessionData: SessionData = {
        analysisId: currentAnalysisId || undefined,
        uploadedFiles,
        contextInfo,
        startedAt: new Date().toISOString(),
      };

      // Only save if there's meaningful data
      const hasData = sessionData.analysisId || 
                     sessionData.uploadedFiles.length > 0 || 
                     Object.keys(sessionData.contextInfo).length > 0;

      if (hasData) {
        PersistenceService.saveCurrentSession(sessionData);
      }
    } catch (error) {
      console.error('Failed to save current session:', error);
    }
  }, [currentAnalysisId, uploadedFiles, contextInfo]);

  /**
   * Clear recovery data
   */
  const clearRecoveryData = useCallback(() => {
    PersistenceService.clearCurrentSession();
    PersistenceService.clearTempFiles();
  }, []);

  /**
   * Auto-save current session periodically
   */
  useEffect(() => {
    if (!config.autoRecover) return;

    const interval = setInterval(() => {
      saveCurrentSession();
    }, 30000); // Save every 30 seconds

    return () => clearInterval(interval);
  }, [config.autoRecover, saveCurrentSession]);

  /**
   * Save session on page unload
   */
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveCurrentSession();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveCurrentSession]);

  /**
   * Check for recovery data on mount
   */
  useEffect(() => {
    const recoveryResult = checkRecoverableData();
    
    if (recoveryResult.hasRecoverableData && config.autoRecover) {
      // Auto-recover if configured to do so
      const recovered = recoverSession();
      
      if (recovered) {
        console.log('Auto-recovered previous session');
      }
    }
  }, [config.autoRecover, checkRecoverableData, recoverSession]);

  return {
    checkRecoverableData,
    recoverSession,
    saveCurrentSession,
    clearRecoveryData,
    hasRecoverableData: checkRecoverableData().hasRecoverableData,
  };
}