/**
 * Contract Table Component
 * Table display for contract list with actions
 */

import React from 'react';
import {
  Box,
  HStack,
  Text,
  Button,
  Icon,
  Badge,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { FiPlus, FiFileText, FiEye, FiDownload, FiMoreVertical } from 'react-icons/fi';
import type { Contract } from '../types';

interface ContractTableProps {
  contracts?: Contract[];
  onViewContract: (contract: Contract) => void;
  onSignContract: (contract: Contract) => void;
  onCreateContract: () => void;
}

export function ContractTable({ 
  contracts, 
  onViewContract, 
  onSignContract, 
  onCreateContract 
}: ContractTableProps) {
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return 'gray';
      case 'PENDING_SIGNATURES':
        return 'yellow';
      case 'EXECUTED':
        return 'green';
      case 'CANCELLED':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return '草稿';
      case 'PENDING_SIGNATURES':
        return '等待签署';
      case 'EXECUTED':
        return '已执行';
      case 'CANCELLED':
        return '已取消';
      default:
        return status;
    }
  };

  if (!contracts || contracts.length === 0) {
    return (
      <Box p={8} textAlign="center">
        <Icon as={FiFileText} boxSize={8} color="gray.400" mb={4} />
        <Text color="gray.500" mb={4}>暂无合同</Text>
        <Button
          leftIcon={<Icon as={FiPlus} />}
          colorScheme="blue"
          variant="outline"
          onClick={onCreateContract}
        >
          创建第一个合同
        </Button>
      </Box>
    );
  }

  return (
    <Box
      bg={cardBg}
      rounded="lg"
      border="1px"
      borderColor={borderColor}
      overflow="hidden"
    >
      <Box p={6} borderBottom="1px" borderColor={borderColor}>
        <HStack justify="space-between" align="center">
          <Text fontSize="lg" fontWeight="semibold">合同列表</Text>
          <Button
            leftIcon={<Icon as={FiPlus} />}
            colorScheme="blue"
            size="sm"
            onClick={onCreateContract}
          >
            新建合同
          </Button>
        </HStack>
      </Box>

      <TableContainer>
        <Table variant="simple">
          <Thead bg={useColorModeValue('gray.50', 'gray.700')}>
            <Tr>
              <Th>合同ID</Th>
              <Th>状态</Th>
              <Th>金额</Th>
              <Th>签署进度</Th>
              <Th>创建时间</Th>
              <Th width="100px">操作</Th>
            </Tr>
          </Thead>
          <Tbody>
            {contracts.map((contract) => (
              <Tr key={contract.id}>
                <Td>
                  <Text fontSize="sm" fontFamily="mono">
                    {contract.id.slice(-8)}
                  </Text>
                </Td>
                <Td>
                  <Badge colorScheme={getStatusColor(contract.status)} size="sm">
                    {getStatusText(contract.status)}
                  </Badge>
                </Td>
                <Td>
                  {contract.totalAmount 
                    ? `¥${contract.totalAmount.toLocaleString()}`
                    : '-'
                  }
                </Td>
                <Td>
                  <HStack>
                    <Text fontSize="sm">
                      {contract.signatureStatus.signingProgress}%
                    </Text>
                    {contract.status === 'PENDING_SIGNATURES' && (
                      <Badge size="sm" colorScheme="yellow">
                        {contract.signatureStatus.clientSigned ? '客户已签' : ''}
                        {contract.signatureStatus.professionalSigned ? '专业已签' : ''}
                      </Badge>
                    )}
                  </HStack>
                </Td>
                <Td>
                  <Text fontSize="sm">
                    {new Date(contract.createdAt).toLocaleDateString('zh-CN')}
                  </Text>
                </Td>
                <Td>
                  <Menu>
                    <MenuButton
                      as={Button}
                      variant="ghost"
                      size="sm"
                      icon={<Icon as={FiMoreVertical} />}
                    >
                      <Icon as={FiMoreVertical} />
                    </MenuButton>
                    <MenuList>
                      <MenuItem
                        icon={<Icon as={FiEye} />}
                        onClick={() => onViewContract(contract)}
                      >
                        查看合同
                      </MenuItem>
                      {contract.status === 'PENDING_SIGNATURES' && (
                        <MenuItem
                          icon={<Icon as={FiFileText} />}
                          onClick={() => onSignContract(contract)}
                        >
                          签署合同
                        </MenuItem>
                      )}
                      <MenuItem
                        icon={<Icon as={FiDownload} />}
                        onClick={() => {
                          toast({
                            title: '下载功能',
                            description: '下载功能正在开发中',
                            status: 'info',
                            duration: 3000,
                          });
                        }}
                      >
                        下载
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
}