/**
 * Contract Business Logic Unit Tests
 * Tests for contract business rules and validation logic
 */

import { describe, it, expect } from 'vitest';
import { ContractBusinessLogic } from '../../../asd-backend/src/domains/contract/services/contractBusinessLogic';

describe('ContractBusinessLogic', () => {
  describe('calculateSignatureStatus', () => {
    it('should calculate status with no signatures', () => {
      const signatures: any[] = [];
      
      const result = ContractBusinessLogic.calculateSignatureStatus(signatures);
      
      expect(result).toEqual({
        clientSigned: false,
        professionalSigned: false,
        allPartiesSigned: false,
        signingProgress: 0,
      });
    });

    it('should calculate status with client signature only', () => {
      const signatures = [{ signerRole: 'CLIENT' }];
      
      const result = ContractBusinessLogic.calculateSignatureStatus(signatures);
      
      expect(result).toEqual({
        clientSigned: true,
        professionalSigned: false,
        allPartiesSigned: false,
        signingProgress: 50,
      });
    });

    it('should calculate status with professional signature only', () => {
      const signatures = [{ signerRole: 'PROFESSIONAL' }];
      
      const result = ContractBusinessLogic.calculateSignatureStatus(signatures);
      
      expect(result).toEqual({
        clientSigned: false,
        professionalSigned: true,
        allPartiesSigned: false,
        signingProgress: 50,
      });
    });

    it('should calculate status with both signatures', () => {
      const signatures = [
        { signerRole: 'CLIENT' },
        { signerRole: 'PROFESSIONAL' },
      ];
      
      const result = ContractBusinessLogic.calculateSignatureStatus(signatures);
      
      expect(result).toEqual({
        clientSigned: true,
        professionalSigned: true,
        allPartiesSigned: true,
        signingProgress: 100,
      });
    });
  });

  describe('validateBasicSignature', () => {
    it('should validate valid signature data', () => {
      const validSignature = {
        timestamp: '2025-08-13T10:00:00Z',
        signatureType: 'digital',
        signatureData: 'base64-encoded-signature',
      };
      
      const result = ContractBusinessLogic.validateBasicSignature(validSignature);
      
      expect(result).toBe(true);
    });

    it('should reject null signature data', () => {
      const result = ContractBusinessLogic.validateBasicSignature(null);
      
      expect(result).toBe(false);
    });

    it('should reject signature without timestamp', () => {
      const invalidSignature = {
        signatureType: 'digital',
        signatureData: 'base64-encoded-signature',
      };
      
      const result = ContractBusinessLogic.validateBasicSignature(invalidSignature);
      
      expect(result).toBe(false);
    });

    it('should reject signature with invalid timestamp', () => {
      const invalidSignature = {
        timestamp: 'invalid-date',
        signatureType: 'digital',
        signatureData: 'base64-encoded-signature',
      };
      
      const result = ContractBusinessLogic.validateBasicSignature(invalidSignature);
      
      expect(result).toBe(false);
    });

    it('should reject signature with invalid signature type', () => {
      const invalidSignature = {
        timestamp: '2025-08-13T10:00:00Z',
        signatureType: 'invalid-type',
        signatureData: 'base64-encoded-signature',
      };
      
      const result = ContractBusinessLogic.validateBasicSignature(invalidSignature);
      
      expect(result).toBe(false);
    });

    it('should accept signature without signature type', () => {
      const validSignature = {
        timestamp: '2025-08-13T10:00:00Z',
        signatureData: 'base64-encoded-signature',
      };
      
      const result = ContractBusinessLogic.validateBasicSignature(validSignature);
      
      expect(result).toBe(true);
    });
  });
});