import {
  chakra,
  VStack,
  HStack,
  Text,
  Input,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  InputGroup,
  InputRightElement,
  PinInput,
  PinInputField,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Badge,
  Box,
  Divider,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Progress,
  useDisclosure
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback, useMemo, useEffect } from "react";
import { 
  FiEye, 
  FiEyeOff, 
  FiShield, 
  FiLock, 
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiSmartphone
} from "react-icons/fi";

interface PaymentSecurityData {
  // Card information (if using card payment)
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardholderName?: string;
  
  // Two-factor authentication
  verificationCode?: string;
  verificationMethod: 'sms' | 'email' | 'authenticator';
  
  // Security confirmations
  riskAcknowledged: boolean;
  termsAccepted: boolean;
  
  // Device verification
  deviceFingerprint?: string;
}

interface SecurityValidation {
  field: keyof PaymentSecurityData;
  isValid: boolean;
  errorMessage?: string;
  strength?: 'weak' | 'medium' | 'strong';
}

interface RiskAssessment {
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  requiresAdditionalVerification: boolean;
  suggestedActions: string[];
}

interface SecurePaymentInputProps extends HTMLChakraProps<"div"> {
  paymentMethod: 'wechat' | 'alipay' | 'card';
  amount: number;
  orderId: string;
  onSecurityValidated: (data: PaymentSecurityData) => void;
  onCancel: () => void;
  isProcessing?: boolean;
  riskAssessment?: RiskAssessment;
}

const SecurePaymentInput: FC<SecurePaymentInputProps> = (props) => {
  const {
    paymentMethod,
    amount,
    orderId,
    onSecurityValidated,
    onCancel,
    isProcessing = false,
    riskAssessment,
    ...rest
  } = props;

  const toast = useToast();
  const { isOpen: isVerificationOpen, onOpen: openVerification, onClose: closeVerification } = useDisclosure();
  
  const [securityData, setSecurityData] = useState<PaymentSecurityData>({
    verificationMethod: 'sms',
    riskAcknowledged: false,
    termsAccepted: false
  });

  const [validations, setValidations] = useState<SecurityValidation[]>([]);
  const [showSensitiveFields, setShowSensitiveFields] = useState(false);
  const [verificationStep, setVerificationStep] = useState(0); // 0: initial, 1: verification sent, 2: verified
  const [verificationCountdown, setVerificationCountdown] = useState(0);
  const [attempts, setAttempts] = useState(0);

  // Security validation rules
  const validateField = useCallback((field: keyof PaymentSecurityData, value: any): SecurityValidation => {
    switch (field) {
      case 'cardNumber':
        if (paymentMethod !== 'card') return { field, isValid: true };
        const cardNumber = (value as string || '').replace(/\s/g, '');
        const isValidLength = cardNumber.length >= 13 && cardNumber.length <= 19;
        const isNumeric = /^\d+$/.test(cardNumber);
        const passesLuhn = luhnCheck(cardNumber);
        return {
          field,
          isValid: isValidLength && isNumeric && passesLuhn,
          errorMessage: !isValidLength ? '卡号长度不正确' : 
                       !isNumeric ? '卡号只能包含数字' :
                       !passesLuhn ? '卡号校验失败' : undefined
        };

      case 'expiryDate':
        if (paymentMethod !== 'card') return { field, isValid: true };
        const expiry = value as string;
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
          return { field, isValid: false, errorMessage: '请输入正确的过期日期格式 (MM/YY)' };
        }
        const [month, year] = expiry.split('/').map(Number);
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (month < 1 || month > 12) {
          return { field, isValid: false, errorMessage: '月份必须在01-12之间' };
        }
        if (year < currentYear || (year === currentYear && month < currentMonth)) {
          return { field, isValid: false, errorMessage: '卡片已过期' };
        }
        return { field, isValid: true };

      case 'cvv':
        if (paymentMethod !== 'card') return { field, isValid: true };
        const cvv = value as string;
        const isValidCvv = /^\d{3,4}$/.test(cvv);
        return {
          field,
          isValid: isValidCvv,
          errorMessage: isValidCvv ? undefined : 'CVV必须是3-4位数字'
        };

      case 'cardholderName':
        if (paymentMethod !== 'card') return { field, isValid: true };
        const name = (value as string || '').trim();
        const isValidName = name.length >= 2 && name.length <= 50;
        return {
          field,
          isValid: isValidName,
          errorMessage: isValidName ? undefined : '持卡人姓名长度必须在2-50字符之间'
        };

      case 'verificationCode':
        const code = value as string;
        const isValidCode = /^\d{6}$/.test(code);
        return {
          field,
          isValid: isValidCode,
          errorMessage: isValidCode ? undefined : '验证码必须是6位数字'
        };

      default:
        return { field, isValid: true };
    }
  }, [paymentMethod]);

  // Luhn algorithm for credit card validation
  const luhnCheck = (cardNumber: string): boolean => {
    const digits = cardNumber.split('').map(Number).reverse();
    let sum = 0;
    
    for (let i = 0; i < digits.length; i++) {
      let digit = digits[i];
      if (i % 2 === 1) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      sum += digit;
    }
    
    return sum % 10 === 0;
  };

  // Update security data and validate
  const updateSecurityData = useCallback((field: keyof PaymentSecurityData, value: any) => {
    setSecurityData(prev => ({ ...prev, [field]: value }));
    
    const validation = validateField(field, value);
    setValidations(prev => {
      const filtered = prev.filter(v => v.field !== field);
      return [...filtered, validation];
    });
  }, [validateField]);

  // Format card number with spaces
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted;
  };

  // Send verification code
  const sendVerificationCode = useCallback(async () => {
    try {
      setVerificationStep(1);
      setVerificationCountdown(60);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const methodText = {
        sms: '短信',
        email: '邮箱',
        authenticator: '身份验证器'
      }[securityData.verificationMethod];
      
      toast({
        title: "验证码已发送",
        description: `验证码已发送至您的${methodText}`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      
    } catch (error) {
      toast({
        title: "发送失败",
        description: "验证码发送失败，请重试",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      setVerificationStep(0);
    }
  }, [securityData.verificationMethod, toast]);

  // Verification countdown effect
  useEffect(() => {
    if (verificationCountdown > 0) {
      const timer = setTimeout(() => {
        setVerificationCountdown(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [verificationCountdown]);

  // Verify security code
  const verifySecurityCode = useCallback(async () => {
    if (!securityData.verificationCode) return;

    const validation = validateField('verificationCode', securityData.verificationCode);
    if (!validation.isValid) {
      toast({
        title: "验证码格式错误",
        description: validation.errorMessage,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      // Simulate verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (securityData.verificationCode === '123456') { // Mock success
        setVerificationStep(2);
        toast({
          title: "验证成功",
          description: "身份验证完成",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        setAttempts(prev => prev + 1);
        if (attempts >= 2) {
          toast({
            title: "验证失败次数过多",
            description: "请稍后再试或联系客服",
            status: "error",
            duration: 5000,
            isClosable: true,
          });
          onCancel();
        } else {
          toast({
            title: "验证码错误",
            description: `验证码错误，还可尝试${3 - attempts - 1}次`,
            status: "error",
            duration: 3000,
            isClosable: true,
          });
        }
      }
    } catch (error) {
      toast({
        title: "验证失败",
        description: "网络错误，请重试",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [securityData.verificationCode, validateField, attempts, toast, onCancel]);

  // Check if form is valid
  const isFormValid = useMemo(() => {
    const requiredValidations = paymentMethod === 'card' 
      ? ['cardNumber', 'expiryDate', 'cvv', 'cardholderName']
      : [];
    
    const hasAllValidations = requiredValidations.every(field => 
      validations.some(v => v.field === field && v.isValid)
    );
    
    const hasVerification = verificationStep === 2;
    const hasConsents = securityData.riskAcknowledged && securityData.termsAccepted;
    
    return hasAllValidations && hasVerification && hasConsents;
  }, [validations, verificationStep, securityData, paymentMethod]);

  // Get field validation
  const getFieldValidation = (field: keyof PaymentSecurityData) => {
    return validations.find(v => v.field === field);
  };

  // Handle final submission
  const handleSubmit = useCallback(() => {
    if (isFormValid) {
      onSecurityValidated(securityData);
    }
  }, [isFormValid, securityData, onSecurityValidated]);

  // Risk level color mapping
  const getRiskConfig = () => {
    if (!riskAssessment) return { color: 'green', label: '低风险', bg: 'green.50' };
    
    switch (riskAssessment.riskLevel) {
      case 'low':
        return { color: 'green', label: '低风险', bg: 'green.50' };
      case 'medium':
        return { color: 'orange', label: '中等风险', bg: 'orange.50' };
      case 'high':
        return { color: 'red', label: '高风险', bg: 'red.50' };
      default:
        return { color: 'gray', label: '未知', bg: 'gray.50' };
    }
  };

  const riskConfig = getRiskConfig();

  return (
    <chakra.div {...rest}>
      <VStack align="start" gap="6" w="full">
        {/* Security Header */}
        <HStack gap="3" w="full" p="4" bg="blue.50" rounded="lg" border="1px solid" borderColor="blue.200">
          <FiShield size="20" color="var(--chakra-colors-blue-600)" />
          <VStack align="start" gap="1" flex="1">
            <Text fontSize="sm" fontWeight="semibold" color="blue.800">
              安全支付验证
            </Text>
            <Text fontSize="xs" color="blue.600">
              我们采用多重安全措施保护您的支付信息
            </Text>
          </VStack>
          <Badge variant="subtle" colorPalette="blue" size="sm">
            SSL加密
          </Badge>
        </HStack>

        {/* Risk Assessment */}
        {riskAssessment && (\n          <Alert status={riskConfig.color === 'red' ? 'error' : riskConfig.color === 'orange' ? 'warning' : 'info'} variant=\"subtle\" rounded=\"lg\">\n            <AlertIcon />\n            <VStack align=\"start\" gap=\"2\" flex=\"1\">\n              <AlertTitle fontSize=\"sm\">\n                风险评估: {riskConfig.label}\n              </AlertTitle>\n              {riskAssessment.riskFactors.length > 0 && (\n                <AlertDescription fontSize=\"xs\">\n                  <VStack align=\"start\" gap=\"1\">\n                    {riskAssessment.riskFactors.map((factor, index) => (\n                      <Text key={index}>• {factor}</Text>\n                    ))}\n                  </VStack>\n                </AlertDescription>\n              )}\n              {riskAssessment.suggestedActions.length > 0 && (\n                <VStack align=\"start\" gap=\"1\">\n                  <Text fontSize=\"xs\" fontWeight=\"medium\">建议采取以下措施:</Text>\n                  {riskAssessment.suggestedActions.map((action, index) => (\n                    <Text key={index} fontSize=\"xs\" color=\"gray.600\">• {action}</Text>\n                  ))}\n                </VStack>\n              )}\n            </VStack>\n          </Alert>\n        )}\n\n        {/* Payment Method Specific Fields */}\n        {paymentMethod === 'card' && (\n          <VStack align=\"start\" gap=\"4\" w=\"full\">\n            <Text fontSize=\"sm\" fontWeight=\"semibold\">\n              银行卡信息\n            </Text>\n            \n            {/* Card Number */}\n            <FormControl isInvalid={getFieldValidation('cardNumber')?.isValid === false}>\n              <FormLabel fontSize=\"xs\" color=\"gray.600\">\n                <HStack gap=\"1\">\n                  <FiLock size=\"12\" />\n                  <Text>卡号</Text>\n                </HStack>\n              </FormLabel>\n              <Input\n                placeholder=\"请输入银行卡号\"\n                value={formatCardNumber(securityData.cardNumber || '')}\n                onChange={(e) => {\n                  const cleaned = e.target.value.replace(/\\s/g, '');\n                  updateSecurityData('cardNumber', cleaned);\n                }}\n                maxLength={23} // 19 digits + 4 spaces\n                bg=\"white\"\n                fontFamily=\"mono\"\n              />\n              <FormErrorMessage>\n                {getFieldValidation('cardNumber')?.errorMessage}\n              </FormErrorMessage>\n              <FormHelperText fontSize=\"xs\">\n                您的卡号将被加密存储\n              </FormHelperText>\n            </FormControl>\n\n            <HStack gap=\"4\" w=\"full\">\n              {/* Expiry Date */}\n              <FormControl isInvalid={getFieldValidation('expiryDate')?.isValid === false} flex=\"1\">\n                <FormLabel fontSize=\"xs\" color=\"gray.600\">有效期</FormLabel>\n                <Input\n                  placeholder=\"MM/YY\"\n                  value={securityData.expiryDate || ''}\n                  onChange={(e) => {\n                    let value = e.target.value.replace(/\\D/g, '');\n                    if (value.length >= 2) {\n                      value = value.substring(0, 2) + '/' + value.substring(2, 4);\n                    }\n                    updateSecurityData('expiryDate', value);\n                  }}\n                  maxLength={5}\n                  bg=\"white\"\n                  fontFamily=\"mono\"\n                />\n                <FormErrorMessage>\n                  {getFieldValidation('expiryDate')?.errorMessage}\n                </FormErrorMessage>\n              </FormControl>\n\n              {/* CVV */}\n              <FormControl isInvalid={getFieldValidation('cvv')?.isValid === false} flex=\"1\">\n                <FormLabel fontSize=\"xs\" color=\"gray.600\">CVV</FormLabel>\n                <InputGroup>\n                  <Input\n                    type={showSensitiveFields ? 'text' : 'password'}\n                    placeholder=\"CVV\"\n                    value={securityData.cvv || ''}\n                    onChange={(e) => updateSecurityData('cvv', e.target.value.replace(/\\D/g, ''))}\n                    maxLength={4}\n                    bg=\"white\"\n                    fontFamily=\"mono\"\n                  />\n                  <InputRightElement>\n                    <Button\n                      variant=\"ghost\"\n                      size=\"xs\"\n                      onClick={() => setShowSensitiveFields(!showSensitiveFields)}\n                    >\n                      {showSensitiveFields ? <FiEyeOff size=\"14\" /> : <FiEye size=\"14\" />}\n                    </Button>\n                  </InputRightElement>\n                </InputGroup>\n                <FormErrorMessage>\n                  {getFieldValidation('cvv')?.errorMessage}\n                </FormErrorMessage>\n              </FormControl>\n            </HStack>\n\n            {/* Cardholder Name */}\n            <FormControl isInvalid={getFieldValidation('cardholderName')?.isValid === false}>\n              <FormLabel fontSize=\"xs\" color=\"gray.600\">持卡人姓名</FormLabel>\n              <Input\n                placeholder=\"请输入持卡人姓名\"\n                value={securityData.cardholderName || ''}\n                onChange={(e) => updateSecurityData('cardholderName', e.target.value)}\n                bg=\"white\"\n              />\n              <FormErrorMessage>\n                {getFieldValidation('cardholderName')?.errorMessage}\n              </FormErrorMessage>\n            </FormControl>\n          </VStack>\n        )}\n\n        <Divider />\n\n        {/* Two-Factor Authentication */}\n        <VStack align=\"start\" gap=\"4\" w=\"full\">\n          <Text fontSize=\"sm\" fontWeight=\"semibold\">\n            <HStack gap=\"2\">\n              <FiSmartphone size=\"16\" />\n              <Text>身份验证</Text>\n            </HStack>\n          </Text>\n\n          {verificationStep === 0 && (\n            <VStack align=\"start\" gap=\"3\" w=\"full\">\n              <FormControl>\n                <FormLabel fontSize=\"xs\" color=\"gray.600\">验证方式</FormLabel>\n                <HStack gap=\"3\">\n                  {[\n                    { value: 'sms', label: '短信验证', icon: <FiSmartphone size=\"16\" /> },\n                    { value: 'email', label: '邮箱验证', icon: <FiSmartphone size=\"16\" /> }\n                  ].map(method => (\n                    <Button\n                      key={method.value}\n                      variant={securityData.verificationMethod === method.value ? 'solid' : 'outline'}\n                      size=\"sm\"\n                      leftIcon={method.icon}\n                      onClick={() => updateSecurityData('verificationMethod', method.value)}\n                    >\n                      {method.label}\n                    </Button>\n                  ))}\n                </HStack>\n              </FormControl>\n              \n              <Button\n                colorPalette=\"blue\"\n                variant=\"outline\"\n                size=\"sm\"\n                onClick={sendVerificationCode}\n                leftIcon={<FiSmartphone />}\n              >\n                发送验证码\n              </Button>\n            </VStack>\n          )}\n\n          {verificationStep === 1 && (\n            <VStack align=\"start\" gap=\"3\" w=\"full\">\n              <Text fontSize=\"xs\" color=\"gray.600\">\n                验证码已发送至您的{securityData.verificationMethod === 'sms' ? '手机' : '邮箱'}\n              </Text>\n              \n              <FormControl isInvalid={getFieldValidation('verificationCode')?.isValid === false}>\n                <FormLabel fontSize=\"xs\" color=\"gray.600\">请输入6位验证码</FormLabel>\n                <HStack gap=\"2\">\n                  <PinInput\n                    size=\"md\"\n                    onChange={(value) => updateSecurityData('verificationCode', value)}\n                    onComplete={verifySecurityCode}\n                  >\n                    {[...Array(6)].map((_, index) => (\n                      <PinInputField key={index} />\n                    ))}\n                  </PinInput>\n                </HStack>\n                <FormErrorMessage>\n                  {getFieldValidation('verificationCode')?.errorMessage}\n                </FormErrorMessage>\n              </FormControl>\n              \n              <HStack gap=\"2\">\n                <Button\n                  size=\"sm\"\n                  onClick={verifySecurityCode}\n                  leftIcon={<FiCheckCircle />}\n                >\n                  验证\n                </Button>\n                <Button\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  onClick={sendVerificationCode}\n                  isDisabled={verificationCountdown > 0}\n                  leftIcon={<FiRefreshCw />}\n                >\n                  {verificationCountdown > 0 ? `${verificationCountdown}秒后重发` : '重新发送'}\n                </Button>\n              </HStack>\n            </VStack>\n          )}\n\n          {verificationStep === 2 && (\n            <Alert status=\"success\" variant=\"subtle\" size=\"sm\" rounded=\"md\">\n              <AlertIcon />\n              <AlertTitle fontSize=\"xs\">身份验证完成</AlertTitle>\n            </Alert>\n          )}\n        </VStack>\n\n        <Divider />\n\n        {/* Risk and Terms Acceptance */}\n        <VStack align=\"start\" gap=\"3\" w=\"full\">\n          <Text fontSize=\"sm\" fontWeight=\"semibold\">确认与同意</Text>\n          \n          {riskAssessment?.requiresAdditionalVerification && (\n            <FormControl>\n              <HStack align=\"start\" gap=\"3\">\n                <input\n                  type=\"checkbox\"\n                  checked={securityData.riskAcknowledged}\n                  onChange={(e) => updateSecurityData('riskAcknowledged', e.target.checked)}\n                  style={{ marginTop: '2px' }}\n                />\n                <VStack align=\"start\" gap=\"1\">\n                  <Text fontSize=\"xs\" fontWeight=\"medium\">\n                    我已了解此次交易的风险等级为{riskConfig.label}\n                  </Text>\n                  <Text fontSize=\"xs\" color=\"gray.600\">\n                    我确认已阅读风险提示并同意继续进行支付\n                  </Text>\n                </VStack>\n              </HStack>\n            </FormControl>\n          )}\n          \n          <FormControl>\n            <HStack align=\"start\" gap=\"3\">\n              <input\n                type=\"checkbox\"\n                checked={securityData.termsAccepted}\n                onChange={(e) => updateSecurityData('termsAccepted', e.target.checked)}\n                style={{ marginTop: '2px' }}\n              />\n              <VStack align=\"start\" gap=\"1\">\n                <Text fontSize=\"xs\" fontWeight=\"medium\">\n                  我同意支付服务条款和隐私政策\n                </Text>\n                <Text fontSize=\"xs\" color=\"gray.600\">\n                  包括资金安全保障、争议处理机制等条款\n                </Text>\n              </VStack>\n            </HStack>\n          </FormControl>\n        </VStack>\n\n        {/* Action Buttons */}\n        <HStack justify=\"end\" w=\"full\" gap=\"3\" pt=\"4\">\n          <Button variant=\"ghost\" onClick={onCancel} isDisabled={isProcessing}>\n            取消\n          </Button>\n          <Button\n            colorPalette=\"blue\"\n            onClick={handleSubmit}\n            isDisabled={!isFormValid}\n            isLoading={isProcessing}\n            loadingText=\"处理中...\"\n            leftIcon={isFormValid ? <FiShield /> : <FiLock />}\n          >\n            {isFormValid ? '确认支付' : '请完成安全验证'}\n          </Button>\n        </HStack>\n      </VStack>\n    </chakra.div>\n  );\n};\n\nexport { SecurePaymentInput };\nexport type { PaymentSecurityData, RiskAssessment };"