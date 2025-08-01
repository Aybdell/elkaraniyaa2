'use client';
import styles from "../page.module.css";
import { createTranslation } from '@/utils/i18n';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface AppHeaderProps {
  onLoginClick?: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ onLoginClick }) => {
  const { t, i18n } = createTranslation();
  const router = useRouter();
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'success' | 'error'>('error');

  // Close modal when clicking escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    if (isLoginModalOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isLoginModalOpen]);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setIsLangDropdownOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setError(t('wrongCredentials'));
      return;
    }

    try {
      console.log('Starting login process...');
      
      const loginUrl = 'http://localhost:5000/user/login';
      console.log('Sending login request to:', loginUrl);
      
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
        credentials: 'include',
      });
      
      console.log('Login response details:', {
        status: response.status,
        ok: response.ok,
        statusText: response.statusText,
      });
      
      const responseData = await response.json();
      console.log('Parsed response data:', responseData);

      if (response.ok) {
        console.log('Login successful, storing auth data...');
        
        try {
          localStorage.setItem('isAuthenticated', 'true');
          
          if (responseData.accessToken) {
            localStorage.setItem('accessToken', responseData.accessToken);
            console.log('Access token stored in localStorage');
          } else {
            console.warn('No access token in response data');
            throw new Error('No access token received');
          }
          
          // Store refresh token if available
          if (responseData.refreshToken) {
            localStorage.setItem('refreshToken', responseData.refreshToken);
            console.log('Refresh token stored in localStorage');
          }
          
          // Store user data
          const userData = { 
            username: formData.username,
            role: responseData.role
          };
          localStorage.setItem('user', JSON.stringify(userData));
          console.log('Stored user data:', userData);
          
          localStorage.setItem('authTimestamp', Date.now().toString());
          
          // Close modal
          closeModal();
          
          // Redirect based on role
          if (responseData.role === 'admin') {
            router.push('/admin/dashboard');
          } else if (responseData.role === 'doctor') {
            router.push('/doctor/dashboard');
          } else if (responseData.role === 'assistance') {
            router.push('/assistance/dashboard');
          } else {
            console.warn('Unknown role:', responseData.role);
            router.push('/');
          }
        } catch (storageError) {
          console.error('Failed to store auth data:', storageError);
          throw storageError;
        }
      } else {
        console.error('Login failed:', response.status, responseData.message || 'Unknown error');
        setError(t('wrongCredentials'));
        showErrorNotification(t('loginFailed'));
      }
    } catch (error) {
      console.error('Login process error:', error);
      if (error instanceof Error) {
        console.error('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
      }
      setError(t('loginError'));
      showErrorNotification(t('loginError') + (error instanceof Error ? `: ${error.message}` : ''));
    }
  };

  const showErrorNotification = (message: string) => {
    console.log('Showing error notification:', message);
    setNotificationMessage(message);
    setNotificationType('error');
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const openModal = () => {
    // If a custom login handler is provided by the parent, use it
    if (onLoginClick) {
      onLoginClick();
      return;
    }
    
    // Otherwise use the default modal
    setIsLoginModalOpen(true);
    setFormData({ username: '', password: '' }); // Reset form
    setError(''); // Reset error
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    setTimeout(() => setIsAnimating(true), 50);
  };

  const closeModal = () => {
    setIsAnimating(false);
    document.body.style.overflow = ''; // Restore scrolling
    setTimeout(() => setIsLoginModalOpen(false), 400);
  };

  return (
    <>
      {/* Notification component */}
      {showNotification && (
        <div className={`${styles.notification} ${styles[notificationType]}`}>
          <div className={styles.notificationContent}>
            <span>{notificationMessage}</span>
            <button onClick={() => setShowNotification(false)}>×</button>
          </div>
        </div>
      )}

      <div className={styles.header}>
        {/* <Link href="/" className={styles.logo}>{t('clinicName')}</Link> */}
        <Image src="/images/elKaraniaPng.png" alt="Logo" width={70} height={70} className={styles.topBarLogo} />
        <button 
          className={styles.menuButton}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          ☰
        </button>
        <nav className={`${styles.navigation} ${isMobileMenuOpen ? styles.active : ''}`}>
          <Link href="/#home">{t('home')}</Link>
          <Link href="/#about">{t('about')}</Link>
          <Link href="/#doctors">{t('doctors')}</Link>
          <Link href="/#technology">{t('technology')}</Link>
          <Link href="/#resources">{t('resources')}</Link>
          <Link href="/#clinics" className={styles.clinicButton}>{t('clinics')}</Link>
          <Link href="/#appointment">{t('appointment')}</Link>
          <Link href="/#contact">{t('contact')}</Link>
          {/* <Link href="/correct-view">{t('correctView')}</Link> */}
        </nav>
        <div className={styles.buttons}>
          <div className={styles.languageContainer}>
            <button 
              className={styles.languageButton}
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
            >
              {i18n.language?.toUpperCase() || 'EN'} ▼
            </button>
            <div className={`${styles.dropdownContent} ${isLangDropdownOpen ? styles.active : ''}`}>
              <button onClick={() => changeLanguage('en')} className={styles.langButton}>
                <div className={styles.langFlagWrapper}>
                  <Image src="/images/flags/en.png" alt="English" width={20} height={15} className={styles.langFlag} />
                </div>
                <span>English</span>
              </button>
              <button onClick={() => changeLanguage('fr')} className={styles.langButton}>
                <div className={styles.langFlagWrapper}>
                  <Image src="/images/flags/fr.png" alt="Français" width={20} height={15} className={styles.langFlag} />
                </div>
                <span>Français</span>
              </button>
              <button onClick={() => changeLanguage('ar')} className={styles.langButton}>
                <div className={styles.langFlagWrapper}>
                  <Image src="/images/flags/ar.png" alt="العربية" width={20} height={15} className={styles.langFlag} />
                </div>
                <span>العربية</span>
              </button>
            </div>
          </div>
          <button className={styles.login} onClick={openModal}>{t('login')}</button>
        </div>
      </div>

      {isLoginModalOpen && (
        <div 
          className={`${styles.modalOverlay} ${isAnimating ? styles.activeOverlay : ''}`}
          onClick={closeModal}
        >
          <div 
            className={`${styles.modal} ${isAnimating ? styles.activeModal : ''}`}
            onClick={e => e.stopPropagation()}
          >
            <h2 className={styles.modalTitle}>{t('loginTitle')}</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="username"
                placeholder={t('username')}
                value={formData.username}
                onChange={handleChange}
                className={styles.modalInput}
              />
              <input
                type="password"
                name="password"
                placeholder={t('password')}
                value={formData.password}
                onChange={handleChange}
                className={styles.modalInput}
              />
              {error && <p className={styles.modalError}>{error}</p>}
              <button type="submit" className={styles.modalButton}>
                {t('loginButton')}
              </button>
              <p className={styles.modalSignupText}>
                {t('dontHaveAccount')}
                <Link href="/appointment" className={styles.modalSignupLink}>{t('makeAppointment')}</Link>
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AppHeader; 