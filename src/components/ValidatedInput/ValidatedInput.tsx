/** @jsxImportSource react */
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import s from './ValidatedInput.module.scss';

interface ValidatedInputProps {
  type: 'text' | 'email' | 'password';
  placeholder: string;
  icon: IconDefinition;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string | null;
  isValidating?: boolean;
  disabled?: boolean;
}

const ValidatedInput: React.FC<ValidatedInputProps> = ({
  type,
  placeholder,
  icon,
  value,
  onChange,
  onBlur,
  error,
  isValidating = false,
  disabled = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const showError = hasInteracted && error;
  const showSuccess = hasInteracted && !error && value.length > 0;

  const handleBlur = () => {
    setHasInteracted(true);
    setIsFocused(false);
    onBlur?.();
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  return (
    <div className={`${s.input} ${showError ? s.error : ''} ${showSuccess ? s.success : ''} ${isFocused ? s.focused : ''}`}>
      <FontAwesomeIcon 
        icon={icon} 
        className={`${s.icon} ${showError ? s.iconError : ''} ${showSuccess ? s.iconSuccess : ''}`} 
      />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        className={s.inputField}
      />
      {isValidating && (
        <div className={s.loadingSpinner}>
          <div className={s.spinner}></div>
        </div>
      )}
      {showError && (
        <div className={s.errorMessage}>
          <span className={s.errorIcon}>⚠️</span>
          {error}
        </div>
      )}
      {showSuccess && (
        <div className={s.successMessage}>
          <span className={s.successIcon}>✓</span>
          Valid
        </div>
      )}
    </div>
  );
};

export default ValidatedInput;
