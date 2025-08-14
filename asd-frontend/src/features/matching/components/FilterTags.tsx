import { chakra, HStack, Tag, Button } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import type { FilterParams, UserRole } from "../types";

interface FilterTagsProps extends HTMLChakraProps<"div"> {
  filters: FilterParams;
  userRole: UserRole;
  onRemoveFilter: (key: keyof FilterParams) => void;
  onClearAll: () => void;
}

const FilterTags: FC<FilterTagsProps> = (props) => {
  const { filters, userRole, onRemoveFilter, onClearAll, ...rest } = props;

  // Don't render if no filters are active
  const hasFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value.length > 0;
    return value !== undefined && value !== null;
  });

  if (!hasFilters) {
    return null;
  }

  const renderFilterTag = (key: keyof FilterParams, label: string, value: string) => (
    <Tag key={key} variant="outline" colorScheme="brand">
      <chakra.span fontSize="sm">
        {label}: {value}
      </chakra.span>
      <Button
        variant="ghost"
        size="xs"
        ml="1"
        onClick={() => onRemoveFilter(key)}
        p="1"
        minW="auto"
        h="auto"
      >
        ×
      </Button>
    </Tag>
  );

  const formatValue = (key: keyof FilterParams): string | null => {
    const value = filters[key];
    
    switch (key) {
      case 'specialties':
        if (Array.isArray(value) && value.length > 0) {
          const specialtyLabels = value.map(specialty => {
            const labelMap: Record<string, string> = {
              'psychologist': '心理咨询',
              'special_education': '特殊教育',
              'speech_therapy': '语言治疗',
              'occupational_therapy': '职业治疗',
              'behavioral_therapy': '行为干预',
              'cognitive_training': '认知训练',
              'physical_therapy': '物理治疗',
              'music_therapy': '音乐治疗',
            };
            return labelMap[specialty] || specialty;
          });
          return specialtyLabels.join(', ');
        }
        return null;
        
      case 'serviceType':
        if (value) {
          const serviceLabels = {
            'online': '仅在线服务',
            'offline': '仅线下服务', 
            'both': '两者皆可'
          };
          return serviceLabels[value as keyof typeof serviceLabels];
        }
        return null;
        
      case 'hourlyRateRange':
        if (Array.isArray(value) && value.length === 2) {
          return `¥${value[0]} - ¥${value[1]}`;
        }
        return null;
        
      case 'budgetRange':
        if (Array.isArray(value) && value.length === 2) {
          return `¥${value[0]} - ¥${value[1]}`;
        }
        return null;
        
      case 'urgency':
        if (value) {
          const urgencyLabels = {
            'low': '低',
            'medium': '中',
            'high': '高'
          };
          return urgencyLabels[value as keyof typeof urgencyLabels];
        }
        return null;
        
      case 'location':
        if (value) {
          const locationLabels: Record<string, string> = {
            'beijing': '北京',
            'shanghai': '上海', 
            'guangzhou': '广州',
            'shenzhen': '深圳',
            'chengdu': '成都',
            'hangzhou': '杭州',
            'nanjing': '南京',
            'wuhan': '武汉',
            'xian': '西安',
            'online': '仅在线服务',
          };
          return locationLabels[value] || value;
        }
        return null;
        
      case 'sortBy':
        if (value) {
          const sortLabels = {
            'smart': '智能排序',
            'newest': '最新发布',
            'price_asc': '价格由低到高',
            'price_desc': '价格由高到低',
            'distance': '距离优先'
          };
          return sortLabels[value as keyof typeof sortLabels];
        }
        return null;
        
      default:
        return null;
    }
  };

  const getFilterLabel = (key: keyof FilterParams, userRole: UserRole): string => {
    const labels: Record<keyof FilterParams, { parent: string; professional: string }> = {
      specialties: { parent: '专业领域', professional: '专业领域' },
      serviceType: { parent: '服务方式', professional: '服务方式' },
      hourlyRateRange: { parent: '时薪范围', professional: '时薪范围' },
      budgetRange: { parent: '预算范围', professional: '预算范围' },
      urgency: { parent: '紧急度', professional: '紧急度' },
      location: { parent: '地理位置', professional: '地理位置' },
      sortBy: { parent: '排序方式', professional: '排序方式' },
    };
    return labels[key][userRole];
  };

  return (
    <chakra.div {...rest}>
      <HStack gap="2" wrap="wrap">
        {Object.entries(filters).map(([key, value]) => {
          if (!value) return null;
          
          const formattedValue = formatValue(key as keyof FilterParams);
          if (!formattedValue) return null;
          
          const label = getFilterLabel(key as keyof FilterParams, userRole);
          return renderFilterTag(key as keyof FilterParams, label, formattedValue);
        })}
        
        <Button variant="outline" size="sm" onClick={onClearAll}>
          清除全部
        </Button>
      </HStack>
    </chakra.div>
  );
};

export { FilterTags };