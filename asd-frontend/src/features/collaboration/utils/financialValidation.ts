/**
 * Financial data validation utilities
 */

export interface PaymentValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface PaymentData {
  orderId: string;
  amount: number;
  paymentMethod: 'wechat' | 'alipay' | 'card';
  organizationId: string;
}

/**
 * Validates payment amount
 */
export const validatePaymentAmount = (amount: number): PaymentValidationResult => {
  const errors: string[] = [];

  // Check if amount is a valid number
  if (typeof amount !== 'number' || isNaN(amount) || !isFinite(amount)) {
    errors.push('支付金额必须是有效数字');
  }

  // Check if amount is positive
  if (amount <= 0) {
    errors.push('支付金额必须大于0');
  }

  // Check maximum amount (e.g., 100,000 yuan)
  if (amount > 100000) {
    errors.push('支付金额不能超过100,000元');
  }

  // Check minimum amount (e.g., 0.01 yuan)
  if (amount > 0 && amount < 0.01) {
    errors.push('支付金额不能小于0.01元');
  }

  // Check decimal places (max 2 decimal places for currency)
  const decimalPlaces = (amount.toString().split('.')[1] || '').length;
  if (decimalPlaces > 2) {
    errors.push('支付金额最多支持2位小数');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates order ID
 */
export const validateOrderId = (orderId: string): PaymentValidationResult => {
  const errors: string[] = [];

  if (!orderId || typeof orderId !== 'string') {
    errors.push('订单ID不能为空');
  }

  if (orderId.length < 3) {
    errors.push('订单ID格式不正确');
  }

  // Check for potentially malicious content
  const maliciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /eval\(/i,
    /expression\(/i
  ];

  if (maliciousPatterns.some(pattern => pattern.test(orderId))) {
    errors.push('订单ID包含无效字符');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates payment method
 */
export const validatePaymentMethod = (paymentMethod: string): PaymentValidationResult => {
  const errors: string[] = [];
  const validMethods = ['wechat', 'alipay', 'card'];

  if (!validMethods.includes(paymentMethod)) {
    errors.push('不支持的支付方式');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates organization ID
 */
export const validateOrganizationId = (organizationId: string): PaymentValidationResult => {
  const errors: string[] = [];

  if (!organizationId || typeof organizationId !== 'string') {
    errors.push('组织ID不能为空');
  }

  if (organizationId.length < 3) {
    errors.push('组织ID格式不正确');
  }

  // Check for potentially malicious content
  const maliciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /eval\(/i,
    /expression\(/i
  ];

  if (maliciousPatterns.some(pattern => pattern.test(organizationId))) {
    errors.push('组织ID包含无效字符');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Comprehensive payment data validation
 */
export const validatePaymentData = (paymentData: PaymentData): PaymentValidationResult => {
  const allErrors: string[] = [];

  // Validate each field
  const amountValidation = validatePaymentAmount(paymentData.amount);
  allErrors.push(...amountValidation.errors);

  const orderValidation = validateOrderId(paymentData.orderId);
  allErrors.push(...orderValidation.errors);

  const methodValidation = validatePaymentMethod(paymentData.paymentMethod);
  allErrors.push(...methodValidation.errors);

  const orgValidation = validateOrganizationId(paymentData.organizationId);
  allErrors.push(...orgValidation.errors);

  return {
    isValid: allErrors.length === 0,
    errors: allErrors
  };
};

/**
 * Sanitizes string input to prevent XSS
 */
export const sanitizeString = (input: string): string => {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
};

/**
 * Validates and sanitizes text input
 */
export const validateAndSanitizeText = (input: string, maxLength: number = 100): {
  value: string;
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (typeof input !== 'string') {
    errors.push('输入必须是文本');
    return { value: '', isValid: false, errors };
  }

  if (input.length > maxLength) {
    errors.push(`输入长度不能超过${maxLength}个字符`);
  }

  // Check for potentially malicious content
  const maliciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /eval\(/i,
    /expression\(/i,
    /data:/i,
    /vbscript:/i
  ];

  if (maliciousPatterns.some(pattern => pattern.test(input))) {
    errors.push('输入包含无效字符');
  }

  const sanitizedValue = sanitizeString(input);

  return {
    value: sanitizedValue,
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Format currency for display (Chinese Yuan)
 */
export const formatCurrency = (amount: number): string => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '¥0.00';
  }

  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

/**
 * Parse currency input string to number
 */
export const parseCurrencyInput = (input: string): number => {
  if (typeof input !== 'string') {
    return 0;
  }

  // Remove currency symbols and whitespace
  const cleaned = input.replace(/[¥￥,，\s]/g, '');
  const parsed = parseFloat(cleaned);

  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Validates file upload for financial documents
 */
export const validateFileUpload = (file: File): PaymentValidationResult => {
  const errors: string[] = [];

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB in bytes
  if (file.size > maxSize) {
    errors.push('文件大小不能超过5MB');
  }

  // Check file type
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv'
  ];

  if (!allowedTypes.includes(file.type)) {
    errors.push('不支持的文件格式');
  }

  // Check filename for malicious content
  const maliciousPatterns = [
    /\.exe$/i,
    /\.scr$/i,
    /\.bat$/i,
    /\.cmd$/i,
    /\.com$/i,
    /\.pif$/i,
    /\.vbs$/i,
    /\.js$/i,
    /<script/i
  ];

  if (maliciousPatterns.some(pattern => pattern.test(file.name))) {
    errors.push('文件名包含无效字符或扩展名');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Rate limiting for financial operations
 */
class FinancialRateLimiter {
  private attempts: Map<string, { count: number; lastAttempt: number }> = new Map();
  private readonly maxAttempts = 5;
  private readonly windowMs = 60 * 1000; // 1 minute

  isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const record = this.attempts.get(identifier);

    if (!record) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return false;
    }

    // Reset if window has passed
    if (now - record.lastAttempt > this.windowMs) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now });
      return false;
    }

    // Check if limit exceeded
    if (record.count >= this.maxAttempts) {
      return true;
    }

    // Increment count
    record.count++;
    record.lastAttempt = now;
    return false;
  }

  getRemainingAttempts(identifier: string): number {
    const record = this.attempts.get(identifier);
    if (!record) return this.maxAttempts;

    const now = Date.now();
    if (now - record.lastAttempt > this.windowMs) {
      return this.maxAttempts;
    }

    return Math.max(0, this.maxAttempts - record.count);
  }

  getReset(identifier: string): number {
    const record = this.attempts.get(identifier);
    if (!record) return 0;

    return record.lastAttempt + this.windowMs;
  }
}

export const financialRateLimiter = new FinancialRateLimiter();