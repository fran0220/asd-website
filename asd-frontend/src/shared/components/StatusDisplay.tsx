/**
 * Reusable Status Display Component
 * Standardized status indicators across all domains
 */

import { Badge, type BadgeProps } from "@chakra-ui/react";
import type { FC } from "react";

export type StatusType = 
  | 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'CANCELLED' 
  | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' 
  | 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  | 'PLANNING' | 'PAUSED' 
  | 'APPROVED' | 'REJECTED' | 'UNDER_REVIEW'
  | 'SUCCESS' | 'ERROR' | 'WARNING' | 'INFO';

interface StatusDisplayProps extends Omit<BadgeProps, 'variant' | 'colorPalette'> {
  status: StatusType | string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'outline' | 'surface';
}

/**
 * Status configuration mapping
 */
const statusConfig: Record<string, {
  colorPalette: string;
  label?: string;
  variant?: 'solid' | 'outline' | 'surface';
}> = {
  // General states
  ACTIVE: { colorPalette: 'green', variant: 'solid' },
  INACTIVE: { colorPalette: 'gray', variant: 'outline' },
  PENDING: { colorPalette: 'yellow', variant: 'surface' },
  CANCELLED: { colorPalette: 'red', variant: 'outline' },
  
  // Process states
  SCHEDULED: { colorPalette: 'blue', variant: 'surface' },
  IN_PROGRESS: { colorPalette: 'blue', variant: 'solid' },
  COMPLETED: { colorPalette: 'green', variant: 'solid' },
  
  // Content states
  DRAFT: { colorPalette: 'gray', variant: 'outline' },
  PUBLISHED: { colorPalette: 'green', variant: 'solid' },
  ARCHIVED: { colorPalette: 'gray', variant: 'surface' },
  
  // Project states
  PLANNING: { colorPalette: 'purple', variant: 'surface' },
  PAUSED: { colorPalette: 'orange', variant: 'surface' },
  
  // Approval states
  APPROVED: { colorPalette: 'green', variant: 'solid' },
  REJECTED: { colorPalette: 'red', variant: 'solid' },
  UNDER_REVIEW: { colorPalette: 'yellow', variant: 'surface' },
  
  // Alert levels
  SUCCESS: { colorPalette: 'green', variant: 'solid' },
  ERROR: { colorPalette: 'red', variant: 'solid' },
  WARNING: { colorPalette: 'orange', variant: 'solid' },
  INFO: { colorPalette: 'blue', variant: 'surface' },
};

/**
 * Format status text for display
 */
const formatStatusText = (status: string): string => {
  // Check if we have a custom label
  const config = statusConfig[status.toUpperCase()];
  if (config?.label) {
    return config.label;
  }

  // Convert snake_case or UPPER_CASE to Title Case
  return status
    .toLowerCase()
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * StatusDisplay Component
 */
const StatusDisplay: FC<StatusDisplayProps> = ({ 
  status, 
  size = 'sm',
  variant,
  ...props 
}) => {
  const normalizedStatus = status.toString().toUpperCase();
  const config = statusConfig[normalizedStatus] || {
    colorPalette: 'gray',
    variant: 'outline',
  };

  const displayText = formatStatusText(status.toString());
  const finalVariant = variant || config.variant || 'surface';

  return (
    <Badge
      colorPalette={config.colorPalette}
      variant={finalVariant}
      size={size}
      {...props}
    >
      {displayText}
    </Badge>
  );
};

export default StatusDisplay;