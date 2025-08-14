import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { useFilterUrl } from '../hooks/useFilterUrl';
import type { FilterParams } from '../types';

// Mock React Router
const RouterWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('URL Synchronization', () => {
  beforeEach(() => {
    // Reset URL to clean state
    window.history.replaceState({}, '', '/');
  });

  describe('useFilterUrl', () => {
    it('should parse empty URL correctly', () => {
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({});
    });

    it('should parse specialties from URL', () => {
      // Set URL with specialties
      window.history.replaceState({}, '', '/?specialties=psychologist,special_education');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        specialties: ['psychologist', 'special_education'],
      });
    });

    it('should parse service type from URL', () => {
      window.history.replaceState({}, '', '/?serviceType=online');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        serviceType: 'online',
      });
    });

    it('should parse hourly rate range from URL', () => {
      window.history.replaceState({}, '', '/?hourlyRateMin=100&hourlyRateMax=300');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        hourlyRateRange: [100, 300],
      });
    });

    it('should parse urgency from URL', () => {
      window.history.replaceState({}, '', '/?urgency=high');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        urgency: 'high',
      });
    });

    it('should parse budget range from URL', () => {
      window.history.replaceState({}, '', '/?budgetMin=200&budgetMax=500');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        budgetRange: [200, 500],
      });
    });

    it('should parse location from URL', () => {
      window.history.replaceState({}, '', '/?location=beijing');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        location: 'beijing',
      });
    });

    it('should parse sort by from URL', () => {
      window.history.replaceState({}, '', '/?sortBy=price_asc');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        sortBy: 'price_asc',
      });
    });

    it('should parse multiple parameters from URL', () => {
      window.history.replaceState(
        {},
        '',
        '/?specialties=psychologist,speech_therapy&serviceType=online&hourlyRateMin=200&hourlyRateMax=400&location=shanghai'
      );
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      expect(result.current.filtersFromUrl).toEqual({
        specialties: ['psychologist', 'speech_therapy'],
        serviceType: 'online',
        hourlyRateRange: [200, 400],
        location: 'shanghai',
      });
    });

    it('should update URL with filters', () => {
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      const filters: FilterParams = {
        specialties: ['psychologist'],
        serviceType: 'online',
        hourlyRateRange: [100, 300],
        location: 'beijing',
      };

      act(() => {
        result.current.updateUrl(filters);
      });

      // Check that URL was updated
      const urlParams = new URLSearchParams(window.location.search);
      expect(urlParams.get('specialties')).toBe('psychologist');
      expect(urlParams.get('serviceType')).toBe('online');
      expect(urlParams.get('hourlyRateMin')).toBe('100');
      expect(urlParams.get('hourlyRateMax')).toBe('300');
      expect(urlParams.get('location')).toBe('beijing');
    });

    it('should update URL with empty filters', () => {
      // Start with some URL params
      window.history.replaceState({}, '', '/?specialties=psychologist&location=beijing');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      act(() => {
        result.current.updateUrl({});
      });

      // URL should be clean
      expect(window.location.search).toBe('');
    });

    it('should clear URL parameters', () => {
      // Start with URL params
      window.history.replaceState({}, '', '/?specialties=psychologist&location=beijing');
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      act(() => {
        result.current.clearUrl();
      });

      expect(window.location.search).toBe('');
    });

    it('should handle complex filter combinations', () => {
      const filters: FilterParams = {
        specialties: ['psychologist', 'speech_therapy', 'occupational_therapy'],
        serviceType: 'both',
        hourlyRateRange: [150, 450],
        urgency: 'medium',
        budgetRange: [300, 800],
        location: 'guangzhou',
        sortBy: 'distance',
      };

      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      act(() => {
        result.current.updateUrl(filters);
      });

      const urlParams = new URLSearchParams(window.location.search);
      expect(urlParams.get('specialties')).toBe('psychologist,speech_therapy,occupational_therapy');
      expect(urlParams.get('serviceType')).toBe('both');
      expect(urlParams.get('hourlyRateMin')).toBe('150');
      expect(urlParams.get('hourlyRateMax')).toBe('450');
      expect(urlParams.get('urgency')).toBe('medium');
      expect(urlParams.get('budgetMin')).toBe('300');
      expect(urlParams.get('budgetMax')).toBe('800');
      expect(urlParams.get('location')).toBe('guangzhou');
      expect(urlParams.get('sortBy')).toBe('distance');
    });

    it('should ignore invalid parameter values', () => {
      // URL with invalid parameters
      window.history.replaceState(
        {},
        '',
        '/?serviceType=invalid&urgency=invalid&sortBy=invalid&hourlyRateMin=abc&budgetMax=xyz'
      );
      
      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      // Should ignore invalid values
      expect(result.current.filtersFromUrl).toEqual({});
    });

    it('should handle URL encoding correctly', () => {
      const filters: FilterParams = {
        location: '北京', // Chinese characters
        specialties: ['心理咨询'], // Chinese characters
      };

      const { result } = renderHook(() => useFilterUrl(), {
        wrapper: RouterWrapper,
      });

      act(() => {
        result.current.updateUrl(filters);
      });

      // URL should be properly encoded
      expect(window.location.search).toContain('%E5%8C%97%E4%BA%AC'); // Encoded 北京
    });
  });
});