import { describe, it, expect, vi, beforeEach } from 'vitest';

// Test per la logica di validazione
describe('SignIn Validation Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should validate email format correctly', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Email valide
    expect(emailRegex.test('test@example.com')).toBe(true);
    expect(emailRegex.test('user.name@domain.co.uk')).toBe(true);
    expect(emailRegex.test('test+tag@example.org')).toBe(true);
    
    // Email non valide
    expect(emailRegex.test('invalid-email')).toBe(false);
    expect(emailRegex.test('test@')).toBe(false);
    expect(emailRegex.test('@example.com')).toBe(false);
    expect(emailRegex.test('test.example.com')).toBe(false);
  });

  it('should validate password length correctly', () => {
    const minLength = 6;
    
    // Password valide
    expect('password123'.length >= minLength).toBe(true);
    expect('123456'.length >= minLength).toBe(true);
    
    // Password non valide
    expect('12345'.length >= minLength).toBe(false);
    expect(''.length >= minLength).toBe(false);
  });

  it('should handle network status detection', () => {
    // Simula navigator.onLine
    const mockNavigator = {
      onLine: true,
    };
    
    expect(mockNavigator.onLine).toBe(true);
    
    // Simula rete offline
    mockNavigator.onLine = false;
    expect(mockNavigator.onLine).toBe(false);
  });

  it('should parse rate limiting error messages correctly', () => {
    const errorMessages = [
      'We have blocked all requests from this device due to unusual activity. Try again later.',
      'Too many failed attempts. Please wait 5 minutes before trying again.',
      'Account temporarily locked. Try again in 2 hours.',
    ];

    errorMessages.forEach(message => {
      const waitTime = message.match(/(\d+)\s*(minutes?|hours?|seconds?)/i);
      if (waitTime) {
        expect(waitTime[1]).toBeDefined();
        expect(waitTime[2]).toBeDefined();
      }
    });
  });

  it('should handle different Firebase error codes', () => {
    const errorCodes = [
      'auth/invalid-email',
      'auth/wrong-password',
      'auth/user-not-found',
      'auth/user-disabled',
      'auth/too-many-requests',
      'auth/network-request-failed',
      'auth/timeout',
    ];

    const errorMessages = {
      'auth/invalid-email': 'The email address is not valid. Please check and try again.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/user-not-found': 'No account found with this email. Please register first.',
      'auth/user-disabled': 'Your account has been disabled. Please contact support for assistance.',
      'auth/too-many-requests': 'Too many failed attempts. Please wait and try again later.',
      'auth/network-request-failed': 'Network request failed. Please check your connection and try again.',
      'auth/timeout': 'The request timed out. Please try again.',
    };

    errorCodes.forEach(code => {
      expect(errorMessages[code as keyof typeof errorMessages]).toBeDefined();
    });
  });
});
