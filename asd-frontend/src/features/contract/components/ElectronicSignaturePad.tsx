/**
 * Electronic Signature Pad Component
 * Digital signature capture and validation
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Alert,
  AlertIcon,
  FormControl,
  FormLabel,
  Select,
  useColorModeValue,
} from '@chakra-ui/react';
import SignatureCanvas from 'react-signature-canvas';
import type { SignatureData, SignerRole } from '../types';

interface ElectronicSignaturePadProps {
  signerRole: SignerRole;
  onSignature: (signatureData: SignatureData) => void;
  onClear?: () => void;
  disabled?: boolean;
  width?: number;
  height?: number;
}

export function ElectronicSignaturePad({
  signerRole,
  onSignature,
  onClear,
  disabled = false,
  width = 600,
  height = 200,
}: ElectronicSignaturePadProps) {
  const signatureRef = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);
  const [signatureType, setSignatureType] = useState<'digital' | 'electronic'>('digital');

  const canvasBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.300', 'gray.600');

  useEffect(() => {
    if (signatureRef.current) {
      signatureRef.current.on();
    }
  }, []);

  const handleBegin = () => {
    setIsEmpty(false);
  };

  const handleEnd = () => {
    if (signatureRef.current && !signatureRef.current.isEmpty()) {
      const signatureDataUrl = signatureRef.current.toDataURL();
      const signatureData: SignatureData = {
        timestamp: new Date().toISOString(),
        signatureType,
        signature: signatureDataUrl,
        metadata: {
          signerRole,
          deviceInfo: navigator.userAgent,
          canvasSize: { width, height },
        },
      };
      onSignature(signatureData);
    }
  };

  const handleClear = () => {
    if (signatureRef.current) {
      signatureRef.current.clear();
      setIsEmpty(true);
      onClear?.();
    }
  };

  const getRoleLabel = (role: SignerRole) => {
    return role === 'CLIENT' ? '客户' : '专业人员';
  };

  return (
    <VStack spacing={4} align="stretch">
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={2}>
          数字签名 - {getRoleLabel(signerRole)}
        </Text>
        
        <Alert status="info" size="sm" mb={4}>
          <AlertIcon />
          <Text fontSize="sm">
            请在下方区域签署您的姓名。签名将被加密保存，具有法律效力。
          </Text>
        </Alert>
      </Box>

      <FormControl>
        <FormLabel fontSize="sm">签名类型</FormLabel>
        <Select
          value={signatureType}
          onChange={(e) => setSignatureType(e.target.value as 'digital' | 'electronic')}
          size="sm"
          maxW="200px"
        >
          <option value="digital">数字签名</option>
          <option value="electronic">电子签名</option>
        </Select>
      </FormControl>

      <Box
        border="2px"
        borderColor={borderColor}
        borderRadius="md"
        borderStyle="dashed"
        bg={canvasBg}
        p={2}
        position="relative"
      >
        <SignatureCanvas
          ref={signatureRef}
          canvasProps={{
            width,
            height,
            style: {
              width: '100%',
              height: `${height}px`,
              maxWidth: '100%',
              borderRadius: '4px',
            },
          }}
          backgroundColor={canvasBg}
          penColor={useColorModeValue('#000000', '#ffffff')}
          onBegin={handleBegin}
          onEnd={handleEnd}
          disabled={disabled}
        />

        {isEmpty && !disabled && (
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            color="gray.400"
            fontSize="sm"
            fontStyle="italic"
            pointerEvents="none"
          >
            请在此区域签署您的姓名
          </Box>
        )}
      </Box>

      <HStack justify="space-between">
        <Text fontSize="xs" color="gray.500">
          签名时间：{new Date().toLocaleString('zh-CN')}
        </Text>
        
        <HStack spacing={2}>
          <Button
            size="sm"
            variant="outline"
            onClick={handleClear}
            disabled={disabled || isEmpty}
          >
            清除
          </Button>
          
          <Button
            size="sm"
            colorScheme="blue"
            disabled={disabled || isEmpty}
            onClick={() => {
              if (signatureRef.current && !signatureRef.current.isEmpty()) {
                handleEnd();
              }
            }}
          >
            确认签名
          </Button>
        </HStack>
      </HStack>

      <Alert status="warning" size="sm">
        <AlertIcon />
        <Text fontSize="xs">
          请注意：提交签名后将无法修改。请确保签名清晰可辨认。
        </Text>
      </Alert>
    </VStack>
  );
}