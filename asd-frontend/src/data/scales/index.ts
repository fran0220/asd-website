import { carsScale } from './cars';
import { adosScale } from './ados';
import { mchatScale } from './mchat';
import type { Scale, ScaleResponse, ScaleResult } from './types';

export * from './types';

export const scales: Record<string, Scale> = {
  cars: carsScale,
  ados: adosScale,
  mchat: mchatScale
};

export const getScale = (scaleId: string): Scale | undefined => {
  return scales[scaleId];
};

export const getAllScales = (): Scale[] => {
  return Object.values(scales);
};

export const getScaleMetadata = () => {
  return Object.values(scales).map(scale => ({
    id: scale.metadata.id,
    name: scale.metadata.name,
    fullName: scale.metadata.fullName,
    description: scale.metadata.description,
    ageRange: scale.metadata.ageRange,
    duration: scale.metadata.duration,
    enabled: true
  }));
};