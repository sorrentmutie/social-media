import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../firebase';
import { useAppDispatch } from '../../hooks/redux-hooks';
import { setAuthUser } from '../../redux/authUser/slice';
import LoginRegisterForm, {
  AuthDataType,
} from '../../components/loginRegisterForm/LoginRegisterForm';
import swal from 'sweetalert';

const signInStyles = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
};
const content = {
  type: 'login',
  formHeading: 'Welcome Back',
  formHint: 'Enter your credentials to access your account.',
  btnText: 'Sign In',
};

const SignIn: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionError, setConnectionError] = useState(false);

  // Monitora lo stato di connessione
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setConnectionError(false);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setConnectionError(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Validazione input
  const validateInput = (data: AuthDataType): string | null => {
    if (!data.email.trim()) {
      return 'Email is required';
    }
    if (!data.password.trim()) {
      return 'Password is required';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return 'Please enter a valid email address';
    }
    if (data.password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    return null;
  };

  function handleLogin(data: AuthDataType) {
    // Controlla connessione di rete
    if (!isOnline) {
      swal({
        title: 'No Internet Connection',
        text: 'Please check your internet connection and try again.',
        icon: 'error',
      });
      return;
    }

    // Validazione input
    const validationError = validateInput(data);
    if (validationError) {
      swal({
        title: 'Invalid Input',
        text: validationError,
        icon: 'warning',
      });
      return;
    }

    // Esempio di modifica
    // Stato per disabilitare il bottone durante il submit
    if (!(handleLogin as any).isSubmitting) (handleLogin as any).isSubmitting = { current: false };
    const isSubmitting = (handleLogin as any).isSubmitting;

    if (isSubmitting.current) return; // Evita submit multipli
    isSubmitting.current = true;
    setIsLoading(true);
    const a = 5;

    // Disabilita il bottone
    const btn = document.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    if (btn) btn.disabled = true;

    // Timeout per la richiesta
    const timeoutId = setTimeout(() => {
      if (isSubmitting.current) {
        isSubmitting.current = false;
        setIsLoading(false);
        if (btn) btn.disabled = false;
        swal({
          title: 'Request Timeout',
          text: 'The request is taking too long. Please check your connection and try again.',
          icon: 'error',
        });
      }
    }, 30000); // 30 secondi timeout

    (async () => {
      try {
        const { user } = await signInWithEmailAndPassword(auth, data.email, data.password);
        
        // Verifica se l'account è disabilitato (controllo aggiuntivo)
        // Nota: Firebase non espone direttamente la proprietà disabled
        // Questo controllo dovrebbe essere implementato lato server
        // if (user.disabled) {
        //   throw new Error('Account has been disabled');
        // }

        dispatch(
          setAuthUser({
            username: user.displayName,
            email: user.email,
            id: user.uid,
            token: user.refreshToken,
          }),
        );
        navigate(`/users/${user.uid}`);
      } catch (err: any) {
        clearTimeout(timeoutId);
        let message = 'An unexpected error occurred. Please try again.';
        let title = 'Login Error';
        
        // Gestione errori di rete
        if (!navigator.onLine || err.message?.includes('network') || err.message?.includes('fetch')) {
          title = 'Network Error';
          message = 'Please check your internet connection and try again.';
          setConnectionError(true);
        } else if (err.code) {
          switch (err.code) {
            case 'auth/invalid-email':
              message = 'The email address is not valid. Please check and try again.';
              break;
            case 'auth/wrong-password':
              message = 'Incorrect password. Please try again.';
              break;
            case 'auth/user-not-found':
              message = 'No account found with this email. Please register first.';
              break;
            case 'auth/user-disabled':
              title = 'Account Disabled';
              message = 'Your account has been disabled. Please contact support for assistance.';
              break;
            case 'auth/too-many-requests':
              title = 'Too Many Attempts';
              // Estrae il tempo di attesa dal messaggio se disponibile
              const waitTime = err.message?.match(/(\d+)\s*(minutes?|hours?|seconds?)/i);
              if (waitTime) {
                message = `Too many failed attempts. Please wait ${waitTime[1]} ${waitTime[2]} before trying again.`;
              } else {
                message = 'Too many failed attempts. Please wait and try again later.';
              }
              break;
            case 'auth/network-request-failed':
              title = 'Network Error';
              message = 'Network request failed. Please check your connection and try again.';
              setConnectionError(true);
              break;
            case 'auth/timeout':
              title = 'Request Timeout';
              message = 'The request timed out. Please try again.';
              break;
            default:
              message = 'Login failed. Please check your credentials and try again.';
          }
        } else if (err.message === 'Account has been disabled') {
          title = 'Account Disabled';
          message = 'Your account has been disabled. Please contact support for assistance.';
        }
        
        swal({
          title,
          text: message,
          icon: 'error',
        });
      } finally {
        clearTimeout(timeoutId);
        // Riabilita il bottone e resetta lo stato
        if (btn) btn.disabled = false;
        isSubmitting.current = false;
        setIsLoading(false);
      }
    })();
  }

  return (
    <div style={signInStyles}>
      {/* Indicatore di stato di connessione */}
      {!isOnline && (
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          background: '#ff4444',
          color: 'white',
          padding: '10px',
          borderRadius: '5px',
          zIndex: 1000,
        }}>
          🔴 No Internet Connection
        </div>
      )}
      
      {/* Indicatore di loading */}
      {isLoading && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          zIndex: 1000,
        }}>
          🔄 Signing in...
        </div>
      )}
      
      <LoginRegisterForm content={content} submitHandler={handleLogin} />
    </div>
  );
};

export default SignIn;
