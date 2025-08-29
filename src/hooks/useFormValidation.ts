/** @jsxImportSource react */
import { useState, useCallback } from 'react';

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

export interface ValidationRules {
  [key: string]: ValidationRule;
}

export interface ValidationErrors {
  [key: string]: string | null;
}

export const useFormValidation = (rules: ValidationRules) => {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateField = useCallback((name: string, value: string): string | null => {
    const rule = rules[name];
    if (!rule) return null;

    // Required check
    if (rule.required && (!value || value.trim() === '')) {
      const error = `${name} is required`;
      setErrors(prev => ({ ...prev, [name]: error }));
      return error;
    }

    // Skip other validations if value is empty and not required
    if (!value || value.trim() === '') {
      setErrors(prev => ({ ...prev, [name]: null }));
      return null;
    }

    // Min length check
    if (rule.minLength && value.length < rule.minLength) {
      const error = `${name} must be at least ${rule.minLength} characters long`;
      setErrors(prev => ({ ...prev, [name]: error }));
      return error;
    }

    // Max length check
    if (rule.maxLength && value.length > rule.maxLength) {
      const error = `${name} must be no more than ${rule.maxLength} characters long`;
      setErrors(prev => ({ ...prev, [name]: error }));
      return error;
    }

    // Pattern check
    if (rule.pattern && !rule.pattern.test(value)) {
      const error = `Please enter a valid ${name}`;
      setErrors(prev => ({ ...prev, [name]: error }));
      return error;
    }

    // Custom validation
    if (rule.custom) {
      const error = rule.custom(value);
      setErrors(prev => ({ ...prev, [name]: error }));
      return error;
    }

    // No errors
    setErrors(prev => ({ ...prev, [name]: null }));
    return null;
  }, [rules]);

  const validateForm = useCallback((data: { [key: string]: string }): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    Object.keys(rules).forEach(field => {
      const error = validateField(field, data[field] || '');
      newErrors[field] = error;
      if (error) isValid = false;
    });

    setErrors(newErrors);
    return isValid;
  }, [rules, validateField]);

  const setFieldError = useCallback((name: string, error: string | null) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  return {
    errors,
    validateField,
    validateForm,
    setFieldError,
    clearErrors,
  };
};
