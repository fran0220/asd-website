/**
 * Password Validation Hooks
 * Password strength and confirmation validation
 */

import { useState, useMemo } from 'react';

/**
 * Password validation hook with strength indicator
 */
export const usePasswordValidation = (
  requirements: {
    minLength?: number;
    requireUppercase?: boolean;
    requireLowercase?: boolean;
    requireNumbers?: boolean;
    requireSpecialChars?: boolean;
  } = {}
) => {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = true,
  } = requirements;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, level: 'none', feedback: [] };

    let score = 0;
    const feedback: string[] = [];

    // Length check
    if (password.length >= minLength) {
      score += 20;
    } else {
      feedback.push(`At least ${minLength} characters required`);
    }

    // Uppercase check
    if (requireUppercase) {
      if (/[A-Z]/.test(password)) {
        score += 20;
      } else {
        feedback.push('Add uppercase letters');
      }
    }

    // Lowercase check
    if (requireLowercase) {
      if (/[a-z]/.test(password)) {
        score += 20;
      } else {
        feedback.push('Add lowercase letters');
      }
    }

    // Numbers check
    if (requireNumbers) {
      if (/\d/.test(password)) {
        score += 20;
      } else {
        feedback.push('Add numbers');
      }
    }

    // Special characters check
    if (requireSpecialChars) {
      if (/[@$!%*?&]/.test(password)) {
        score += 20;
      } else {
        feedback.push('Add special characters (@$!%*?&)');
      }
    }

    const level = score >= 80 ? 'strong' : score >= 60 ? 'medium' : score >= 40 ? 'weak' : 'very weak';

    return { score, level, feedback };
  }, [password, minLength, requireUppercase, requireLowercase, requireNumbers, requireSpecialChars]);

  const passwordsMatch = useMemo(() => {
    return password === confirmPassword;
  }, [password, confirmPassword]);

  const isValid = useMemo(() => {
    return passwordStrength.score >= 80 && passwordsMatch;
  }, [passwordStrength.score, passwordsMatch]);

  return {
    password,
    confirmPassword,
    setPassword,
    setConfirmPassword,
    passwordStrength,
    passwordsMatch,
    isValid,
    errors: {
      password: passwordStrength.feedback,
      confirmPassword: !passwordsMatch && confirmPassword ? 'Passwords do not match' : null,
    },
  };
};