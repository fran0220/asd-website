import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { FilterParams } from '../types';

/**
 * Custom hook for synchronizing filter state with URL parameters
 */
export function useFilterUrl() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse filters from URL
  const filtersFromUrl = useMemo((): FilterParams => {
    const filters: FilterParams = {};

    // Parse specialties
    const specialtiesParam = searchParams.get('specialties');
    if (specialtiesParam) {
      filters.specialties = specialtiesParam.split(',');
    }

    // Parse service type
    const serviceType = searchParams.get('serviceType');
    if (serviceType && (serviceType === 'online' || serviceType === 'offline' || serviceType === 'both')) {
      filters.serviceType = serviceType;
    }

    // Parse hourly rate range
    const hourlyRateMin = searchParams.get('hourlyRateMin');
    const hourlyRateMax = searchParams.get('hourlyRateMax');
    if (hourlyRateMin && hourlyRateMax) {
      filters.hourlyRateRange = [parseInt(hourlyRateMin, 10), parseInt(hourlyRateMax, 10)];
    }

    // Parse urgency
    const urgency = searchParams.get('urgency');
    if (urgency && (urgency === 'low' || urgency === 'medium' || urgency === 'high')) {
      filters.urgency = urgency;
    }

    // Parse budget range
    const budgetMin = searchParams.get('budgetMin');
    const budgetMax = searchParams.get('budgetMax');
    if (budgetMin && budgetMax) {
      filters.budgetRange = [parseInt(budgetMin, 10), parseInt(budgetMax, 10)];
    }

    // Parse location
    const location = searchParams.get('location');
    if (location) {
      filters.location = location;
    }

    // Parse sort by
    const sortBy = searchParams.get('sortBy');
    if (sortBy && (sortBy === 'smart' || sortBy === 'newest' || sortBy === 'price_asc' || sortBy === 'price_desc' || sortBy === 'distance')) {
      filters.sortBy = sortBy;
    }

    return filters;
  }, [searchParams]);

  // Update URL with filters
  const updateUrl = (filters: FilterParams) => {
    const newSearchParams = new URLSearchParams();

    // Add specialties
    if (filters.specialties?.length) {
      newSearchParams.set('specialties', filters.specialties.join(','));
    }

    // Add service type
    if (filters.serviceType) {
      newSearchParams.set('serviceType', filters.serviceType);
    }

    // Add hourly rate range
    if (filters.hourlyRateRange) {
      newSearchParams.set('hourlyRateMin', filters.hourlyRateRange[0].toString());
      newSearchParams.set('hourlyRateMax', filters.hourlyRateRange[1].toString());
    }

    // Add urgency
    if (filters.urgency) {
      newSearchParams.set('urgency', filters.urgency);
    }

    // Add budget range
    if (filters.budgetRange) {
      newSearchParams.set('budgetMin', filters.budgetRange[0].toString());
      newSearchParams.set('budgetMax', filters.budgetRange[1].toString());
    }

    // Add location
    if (filters.location) {
      newSearchParams.set('location', filters.location);
    }

    // Add sort by
    if (filters.sortBy) {
      newSearchParams.set('sortBy', filters.sortBy);
    }

    setSearchParams(newSearchParams, { replace: true });
  };

  // Clear URL parameters
  const clearUrl = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return {
    filtersFromUrl,
    updateUrl,
    clearUrl,
  };
}