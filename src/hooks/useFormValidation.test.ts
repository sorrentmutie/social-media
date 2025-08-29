import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormValidation, ValidationRules } from './useFormValidation';

describe('useFormValidation', () => {
  const validationRules: ValidationRules = {
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      required: true,
      minLength: 6,
    },
    username: {
      required: true,
      minLength: 3,
      pattern: /^[a-zA-Z0-9_]+$/,
    },
  };

  it('should validate required fields correctly', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      const isValid = result.current.validateForm({
        email: '',
        password: '',
        username: '',
      });
      expect(isValid).toBe(false);
    });

    expect(result.current.errors.email).toBe('email is required');
    expect(result.current.errors.password).toBe('password is required');
    expect(result.current.errors.username).toBe('username is required');
  });

  it('should validate email format correctly', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      result.current.validateField('email', 'invalid-email');
    });

    expect(result.current.errors.email).toBe('Please enter a valid email');
  });

  it('should validate password length correctly', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      result.current.validateField('password', '123');
    });

    expect(result.current.errors.password).toBe('password must be at least 6 characters long');
  });

  it('should validate username pattern correctly', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      result.current.validateField('username', 'user@name');
    });

    expect(result.current.errors.username).toBe('Please enter a valid username');
  });

  it('should pass validation for valid inputs', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      const isValid = result.current.validateForm({
        email: 'test@example.com',
        password: 'password123',
        username: 'testuser',
      });
      expect(isValid).toBe(true);
    });

    expect(result.current.errors.email).toBeNull();
    expect(result.current.errors.password).toBeNull();
    expect(result.current.errors.username).toBeNull();
  });

  it('should handle custom validation', () => {
    const customRules: ValidationRules = {
      passwordConfirmation: {
        required: true,
        custom: (value: string) => {
          if (value !== 'password123') {
            return 'Passwords do not match';
          }
          return null;
        },
      },
    };

    const { result } = renderHook(() => useFormValidation(customRules));

    act(() => {
      result.current.validateField('passwordConfirmation', 'different-password');
    });

    expect(result.current.errors.passwordConfirmation).toBe('Passwords do not match');
  });

  it('should clear errors when clearErrors is called', () => {
    const { result } = renderHook(() => useFormValidation(validationRules));

    act(() => {
      result.current.validateField('email', 'invalid-email');
    });

    expect(result.current.errors.email).toBe('Please enter a valid email');

    act(() => {
      result.current.clearErrors();
    });

    expect(result.current.errors.email).toBeUndefined();
  });
});
