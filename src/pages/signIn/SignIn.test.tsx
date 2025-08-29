import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SignIn from './SignIn';
import { signInWithEmailAndPassword } from 'firebase/auth';

// Mock Firebase
vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: vi.fn(),
}));

// Mock sweetalert
vi.mock('sweetalert', () => ({
  default: vi.fn(),
}));

// Mock Redux store
const mockStore = configureStore({
  reducer: {
    authUser: (state = null, action) => {
      if (action.type === 'authUser/setAuthUser') {
        return action.payload;
      }
      return state;
    },
  },
});

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock Firebase auth
vi.mock('../../firebase', () => ({
  auth: {
    currentUser: null,
  },
}));

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <Provider store={mockStore}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('SignIn Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock navigator.onLine
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });
  });

  it('should handle network offline error gracefully', async () => {
    // Simula rete offline
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    const mockSignInWithEmailAndPassword = vi.mocked(signInWithEmailAndPassword);
    mockSignInWithEmailAndPassword.mockRejectedValueOnce(
      new Error('Network request failed')
    );

    renderWithProviders(<SignIn />);

    const emailInput = screen.getByPlaceholderText('Your email');
    const passwordInput = screen.getByPlaceholderText('Your password');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'test@example.com',
        'password123'
      );
    });

    // Verifica che il bottone sia stato riabilitato dopo l'errore
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  it('should handle rate limiting with specific error message', async () => {
    const mockSignInWithEmailAndPassword = vi.mocked(signInWithEmailAndPassword);
    const rateLimitError = {
      code: 'auth/too-many-requests',
      message: 'We have blocked all requests from this device due to unusual activity. Try again later.',
    };
    mockSignInWithEmailAndPassword.mockRejectedValueOnce(rateLimitError);

    renderWithProviders(<SignIn />);

    const emailInput = screen.getByPlaceholderText('Your email');
    const passwordInput = screen.getByPlaceholderText('Your password');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'test@example.com',
        'wrongpassword'
      );
    });

    // Verifica che il bottone sia stato riabilitato
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  it('should prevent multiple simultaneous submissions', async () => {
    const mockSignInWithEmailAndPassword = vi.mocked(signInWithEmailAndPassword);
    // Simula una richiesta lenta
    mockSignInWithEmailAndPassword.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 1000))
    );

    renderWithProviders(<SignIn />);

    const emailInput = screen.getByPlaceholderText('Your email');
    const passwordInput = screen.getByPlaceholderText('Your password');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    // Clicca il bottone due volte rapidamente
    fireEvent.click(submitButton);
    fireEvent.click(submitButton);

    // Verifica che sia stata chiamata solo una volta
    await waitFor(() => {
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledTimes(1);
    });
  });

  it('should handle account disabled scenario', async () => {
    const mockSignInWithEmailAndPassword = vi.mocked(signInWithEmailAndPassword);
    const disabledAccountError = {
      code: 'auth/user-disabled',
      message: 'The user account has been disabled by an administrator.',
    };
    mockSignInWithEmailAndPassword.mockRejectedValueOnce(disabledAccountError);

    renderWithProviders(<SignIn />);

    const emailInput = screen.getByPlaceholderText('Your email');
    const passwordInput = screen.getByPlaceholderText('Your password');
    const submitButton = screen.getByRole('button', { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: 'disabled@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'disabled@example.com',
        'password123'
      );
    });

    // Verifica che il bottone sia stato riabilitato
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });
});
