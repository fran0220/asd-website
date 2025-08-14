/**
 * Contract Stats Cards Component
 * Statistics overview cards for contract dashboard
 */

import React from 'react';
import {
  SimpleGrid,
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiFileText, FiCheck, FiClock, FiX } from 'react-icons/fi';
import type { Contract } from '../types';

interface ContractStatsCardsProps {
  contracts?: Contract[];
}

interface StatsData {
  total: number;
  draft: number;
  pending: number;
  executed: number;
  cancelled: number;
}

export function ContractStatsCards({ contracts }: ContractStatsCardsProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const getStatusStats = (): StatsData => {
    if (!contracts) return { total: 0, draft: 0, pending: 0, executed: 0, cancelled: 0 };
    
    return contracts.reduce(
      (stats, contract) => {
        stats.total++;
        switch (contract.status) {
          case 'DRAFT':
            stats.draft++;
            break;
          case 'PENDING_SIGNATURES':
            stats.pending++;
            break;
          case 'EXECUTED':
            stats.executed++;
            break;
          case 'CANCELLED':
            stats.cancelled++;
            break;
        }
        return stats;
      },
      { total: 0, draft: 0, pending: 0, executed: 0, cancelled: 0 }
    );
  };

  const stats = getStatusStats();

  const statCards = [
    {
      title: '总合同数',
      value: stats.total,
      icon: FiFileText,
      color: 'blue',
    },
    {
      title: '已执行',
      value: stats.executed,
      icon: FiCheck,
      color: 'green',
    },
    {
      title: '等待签署',
      value: stats.pending,
      icon: FiClock,
      color: 'yellow',
    },
    {
      title: '草稿',
      value: stats.draft,
      icon: FiFileText,
      color: 'gray',
    },
  ];

  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
      {statCards.map((card) => (
        <Box
          key={card.title}
          bg={cardBg}
          p={6}
          rounded="lg"
          border="1px"
          borderColor={borderColor}
          shadow="sm"
        >
          <HStack justify="space-between" align="start">
            <VStack align="start" spacing={1}>
              <Text fontSize="sm" color="gray.500" fontWeight="medium">
                {card.title}
              </Text>
              <Text fontSize="3xl" fontWeight="bold">
                {card.value}
              </Text>
            </VStack>
            <Icon 
              as={card.icon} 
              boxSize={6} 
              color={`${card.color}.500`} 
            />
          </HStack>
        </Box>
      ))}
    </SimpleGrid>
  );
}