import React from "react";
import "../assets/styles/customAlert.css";

const CustomAlert = ({ 
  isOpen, 
  onClose, 
  type = 'info', 
  title, 
  message, 
  autoClose = false,
  autoCloseTime = 3000,
  onConfirm,
  confirmText = "OK" // Thêm thuộc tính confirmText mặc định
}) => {
  React.useEffect(() => {
    if (isOpen && autoClose) {
      const timer = setTimeout(() => {
        if (onConfirm) {
          onConfirm();
        } else {
          onClose();
        }
      }, autoCloseTime);
      
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoClose, autoCloseTime, onClose, onConfirm]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <div className="alert-icon success-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'error':
        return (
          <div className="alert-icon error-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" transform="translate(0, 0)" />
            </svg>
          </div>
        );
      case 'warning':
        return (
          <div className="alert-icon warning-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.124 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="alert-icon info-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="custom-alert-overlay" onClick={onClose}>
      <div className="custom-alert-container" onClick={(e) => e.stopPropagation()}>
        <div className="custom-alert-content">
          {getIcon()}
          
          {title && <h3 className="alert-title">{title}</h3>}
          
          {message && <p className="alert-message">{message}</p>}
          
          {type === 'error' && (
            <button 
              className="btn btn-scan-again"
              onClick={onConfirm}
            >
              {confirmText} {/* Sử dụng confirmText thay vì hardcode "Scan Again" */}
            </button>
          )}
          
          {autoClose && (
            <div className="alert-progress">
              <div 
                className="alert-progress-bar" 
                style={{ 
                  animation: `progress ${autoCloseTime}ms linear forwards` 
                }}
              ></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomAlert;