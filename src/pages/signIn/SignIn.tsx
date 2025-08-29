import React from 'react';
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

  function handleLogin(data: AuthDataType) {
    // Stato per disabilitare il bottone durante il submit
    // (usiamo un ref per evitare re-render, dato che la firma pubblica non può cambiare)
    if (!(handleLogin as any).isSubmitting) (handleLogin as any).isSubmitting = { current: false };
    const isSubmitting = (handleLogin as any).isSubmitting;

    if (isSubmitting.current) return; // Evita submit multipli
    isSubmitting.current = true;

    // Disabilita il bottone
    const btn = document.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    if (btn) btn.disabled = true;

    (async () => {
      try {
        const { user } = await signInWithEmailAndPassword(auth, data.email, data.password);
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
        let message = 'An unexpected error occurred. Please try again.';
        if (err.code) {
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
            case 'auth/too-many-requests':
              message = 'Too many failed attempts. Please wait and try again later.';
              break;
            default:
              message = 'Login failed. Please check your credentials and try again.';
          }
        }
        swal({
          title: 'Login Error',
          text: message,
          icon: 'error',
        });
      } finally {
        // Riabilita il bottone e resetta lo stato
        if (btn) btn.disabled = false;
        isSubmitting.current = false;
      }
    })();
  }

  return (
    <div style={signInStyles}>
      <LoginRegisterForm content={content} submitHandler={handleLogin} />
    </div>
  );
};

export default SignIn;
