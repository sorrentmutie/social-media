import React, { useState, useEffect } from 'react';
import s from './LoginRegisterForm.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faUser } from '@fortawesome/free-solid-svg-icons';
import ValidatedInput from '../ValidatedInput/ValidatedInput';
import { useFormValidation, ValidationRules } from '../../hooks/useFormValidation';

export interface AuthDataType {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  passwordConfirmation?: string;
}

interface LoginRegisterFormProps {
  content: {
    type: string;
    formHeading: string;
    formHint: string;
    btnText: string;
  };
  submitHandler: (arg: AuthDataType) => void;
}
const LoginRegisterForm: React.FC<LoginRegisterFormProps> = ({ content, submitHandler }) => {
  const [authData, setAuthData] = useState<AuthDataType>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    passwordConfirmation: '',
  });

  // Regole di validazione
  const validationRules: ValidationRules = {
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      required: true,
      minLength: 6,
    },
    ...(content.type === 'register' && {
      firstName: {
        required: true,
        minLength: 2,
      },
      lastName: {
        required: true,
        minLength: 2,
      },
      username: {
        required: true,
        minLength: 3,
        pattern: /^[a-zA-Z0-9_]+$/,
      },
      passwordConfirmation: {
        required: true,
        custom: (value: string) => {
          if (value !== authData.password) {
            return 'Passwords do not match';
          }
          return null;
        },
      },
    }),
  };

  const { errors, validateField, validateForm } = useFormValidation(validationRules);

  // Validazione in tempo reale
  useEffect(() => {
    if (authData.email) {
      validateField('email', authData.email);
    }
  }, [authData.email, validateField]);

  useEffect(() => {
    if (authData.password) {
      validateField('password', authData.password);
    }
  }, [authData.password, validateField]);

  useEffect(() => {
    if (content.type === 'register' && authData.passwordConfirmation) {
      validateField('passwordConfirmation', authData.passwordConfirmation);
    }
  }, [authData.passwordConfirmation, authData.password, validateField, content.type]);

  return (
    <div className={s.root}>
      <div className={s.container}>
        <div className={s.card}>
          <div className={s.heading}>
            <h2>{content.formHeading}</h2>
            <span>{content.formHint}</span>
          </div>
          <div className={s.form}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = {
                  firstName: authData.firstName,
                  lastName: authData.lastName,
                  username: authData.username,
                  email: authData.email,
                  password: authData.password,
                  passwordConfirmation: authData.passwordConfirmation || '',
                };
                const isValid = validateForm(formData);
                if (isValid) {
                  submitHandler(authData);
                }
              }}>
              {content.type === 'register' && (
                <>
                  <div className={s.fullName}>
                    <ValidatedInput
                      type="text"
                      placeholder="First Name"
                      icon={faUser}
                      value={authData.firstName}
                      onChange={(value) => setAuthData({ ...authData, firstName: value })}
                      error={errors.firstName}
                    />
                    <ValidatedInput
                      type="text"
                      placeholder="Last Name"
                      icon={faUser}
                      value={authData.lastName}
                      onChange={(value) => setAuthData({ ...authData, lastName: value })}
                      error={errors.lastName}
                    />
                  </div>
                  <ValidatedInput
                    type="text"
                    placeholder="Username"
                    icon={faUser}
                    value={authData.username}
                    onChange={(value) => setAuthData({ ...authData, username: value })}
                    error={errors.username}
                  />
                </>
              )}
              <ValidatedInput
                type="email"
                placeholder={content.type === 'login' ? 'Your email' : 'Email'}
                icon={faEnvelope}
                value={authData.email}
                onChange={(value) => setAuthData({ ...authData, email: value })}
                error={errors.email}
              />
              <ValidatedInput
                type="password"
                placeholder={content.type === 'login' ? 'Your password' : 'Password'}
                icon={faLock}
                value={authData.password}
                onChange={(value) => setAuthData({ ...authData, password: value })}
                error={errors.password}
              />
              {content.type === 'register' && (
                <ValidatedInput
                  type="password"
                  placeholder="Password Confirmation"
                  icon={faLock}
                  value={authData.passwordConfirmation}
                  onChange={(value) => setAuthData({ ...authData, passwordConfirmation: value })}
                                        error={errors.passwordConfirmation || undefined}
                />
              )}
              <button 
                type="submit"
                disabled={Object.values(errors).some(error => error !== null)}
                className={Object.values(errors).some(error => error !== null) ? s.disabledButton : ''}
              >
                {content.btnText}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginRegisterForm;
