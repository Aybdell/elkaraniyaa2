'use client';
import styles from "./page.module.css";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { faEnvelope, faLocationDot, faPhone, faTeletype, faCalendarCheck, faClock, faUserMd, faCalendarPlus, faDownload, faPlus } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import React, { useState, CSSProperties, useEffect } from 'react';
import { createTranslation } from '@/utils/i18n';
import AppHeader from './components/AppHeader';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Main Home Component
function Home() {
  const { t } = createTranslation();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    email: '',
    number: '',
    birthday: '',
    appointDay: '',
    address: '',
    selected_doctor: ''
  });
  const [loginFormData, setLoginFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState<string>('');
  const [loginError, setLoginError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [doctors, setDoctors] = useState<{ id: number; firstname: string; lastname: string; username: string; email: string; password: string; }[]>([]); // State to hold doctors
  const router = useRouter();

  // Scroll progress tracking
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      setScrollProgress(scrollPercent);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Spring-like attraction to mouse cursor
  useEffect(() => {
    const floatingButton = document.querySelector(`.${styles.floatingAppointmentButton}`) as HTMLElement;
    if (!floatingButton) return;

    let mouseX = 0;
    let mouseY = 0;
    let buttonX = 0;
    let buttonY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let isTracking = false;
    let animationId: number;

    // Spring physics parameters
    const springStrength = 0.08; // How strong the spring is
    const damping = 0.85; // How much to dampen the oscillation
    const mass = 1; // Mass of the button (affects responsiveness)

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      if (!isTracking) {
        isTracking = true;
        animateButton();
      }
    };

    const animateButton = () => {
      if (!isTracking) return;

      // Get button dimensions
      const buttonRect = floatingButton.getBoundingClientRect();
      const buttonWidth = buttonRect.width;
      const buttonHeight = buttonRect.height;
      
      // Get viewport dimensions
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Calculate current button center position
      const currentButtonCenterX = buttonX + buttonWidth / 2;
      const currentButtonCenterY = buttonY + buttonHeight / 2;
      
      // Calculate distance from mouse to button center
      const distanceX = mouseX - currentButtonCenterX;
      const distanceY = mouseY - currentButtonCenterY;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
      
      // Apply distance-based attraction strength (stronger when closer)
      const maxDistance = Math.sqrt(viewportWidth * viewportWidth + viewportHeight * viewportHeight);
      const attractionStrength = Math.max(0.02, 0.12 * (1 - distance / maxDistance));
      
      // Calculate spring force
      const springForceX = distanceX * springStrength * attractionStrength;
      const springForceY = distanceY * springStrength * attractionStrength;
      
      // Apply spring physics with damping
      const accelerationX = springForceX / mass;
      const accelerationY = springForceY / mass;
      
      velocityX = (velocityX + accelerationX) * damping;
      velocityY = (velocityY + accelerationY) * damping;
      
      // Update position
      buttonX += velocityX;
      buttonY += velocityY;
      
      // Constrain to viewport boundaries with bounce effect
      const maxX = viewportWidth - buttonWidth;
      const maxY = viewportHeight - buttonHeight;
      
      if (buttonX < 0) {
        buttonX = 0;
        velocityX *= -0.5; // Bounce with reduced velocity
      } else if (buttonX > maxX) {
        buttonX = maxX;
        velocityX *= -0.5; // Bounce with reduced velocity
      }
      
      if (buttonY < 0) {
        buttonY = 0;
        velocityY *= -0.5; // Bounce with reduced velocity
      } else if (buttonY > maxY) {
        buttonY = maxY;
        velocityY *= -0.5; // Bounce with reduced velocity
      }
      
      // Apply the position with slight rotation based on velocity
      const rotation = Math.atan2(velocityY, velocityX) * (180 / Math.PI) * 0.1;
      const scale = 1 + Math.abs(velocityX + velocityY) * 0.0001; // Slight scale based on velocity
      
      floatingButton.style.transform = `translate(${buttonX}px, ${buttonY}px) rotate(${rotation}deg) scale(${scale})`;
      
      // Continue animation
      animationId = requestAnimationFrame(animateButton);
    };

    const handleMouseLeave = () => {
      isTracking = false;
      // Return to original position with spring animation
      const returnToOriginal = () => {
        if (!isTracking) {
          const targetX = 0;
          const targetY = 0;
          const distanceX = targetX - buttonX;
          const distanceY = targetY - buttonY;
          
          // Apply spring force to return to original position
          const springForceX = distanceX * springStrength;
          const springForceY = distanceY * springStrength;
          
          const accelerationX = springForceX / mass;
          const accelerationY = springForceY / mass;
          
          velocityX = (velocityX + accelerationX) * damping;
          velocityY = (velocityY + accelerationY) * damping;
          
          buttonX += velocityX;
          buttonY += velocityY;
          
          const rotation = Math.atan2(velocityY, velocityX) * (180 / Math.PI) * 0.1;
          const scale = 1 + Math.abs(velocityX + velocityY) * 0.0001;
          
          floatingButton.style.transform = `translate(${buttonX}px, ${buttonY}px) rotate(${rotation}deg) scale(${scale})`;
          
          // Continue until close enough to original position
          if (Math.abs(buttonX) > 1 || Math.abs(buttonY) > 1 || Math.abs(velocityX) > 0.1 || Math.abs(velocityY) > 0.1) {
            requestAnimationFrame(returnToOriginal);
          } else {
            // Reset to exact original position
            buttonX = 0;
            buttonY = 0;
            velocityX = 0;
            velocityY = 0;
            floatingButton.style.transform = 'translate(0, 0) rotate(0deg) scale(1)';
          }
        }
      };
      
      setTimeout(returnToOriginal, 1000);
    };

    const handleMouseEnter = () => {
      isTracking = true;
    };

    // Add event listeners
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    // Cleanup
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  // Fetch doctors from the API
  const fetchDoctors = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:5000/doctor/getAllDoctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch doctors: ${response.status}`);
      }

      const responseData = await response.json();
      setDoctors(responseData); // Set the fetched doctors
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctors([]); // Reset doctors on error
    }
  };

  useEffect(() => {
    fetchDoctors(); // Fetch doctors when the component mounts
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.number || !formData.birthday || !formData.appointDay || !formData.address || !formData.selected_doctor) {
      setError('All fields are required.');
      return;
    }

    // Validate phone number format (9 digits)
    const phoneRegex = /^\d{9}$/;
    if (!phoneRegex.test(formData.number)) {
      setError('Phone number must be exactly 9 digits.');
      return;
    }

    // Validate birthday (between 1930 and current year - 6 months)
    const birthDate = new Date(formData.birthday);
    const currentDate = new Date();
    const sixMonthsAgo = new Date(currentDate);
    sixMonthsAgo.setMonth(currentDate.getMonth() - 6);
    
    const minDate = new Date('1930-01-01');
    if (birthDate < minDate || birthDate > sixMonthsAgo) {
      setError('Birth date must be between 1930 and 6 months ago.');
      return;
    }

    // Validate appointment date and time
    const now = new Date();
    const appointmentDateTime = new Date(`${formData.appointDay}`);
    if (appointmentDateTime <= now) {
      setError('Please select a future date and time for the appointment.');
      return;
    }

    try {
      const accessToken = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:5000/appointment/getAppointement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          number: parseInt(formData.number), // Convert to number as per API spec
          birthday: formData.birthday,
          appointDay: formData.appointDay,
          address: formData.address,
          selected_doctor: formData.selected_doctor
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to create appointment');
      }

      // Show success message using window alert
      window.alert(responseData.message);
      // Reset form data
      setFormData({
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        email: '',
        number: '',
        birthday: '',
        appointDay: '',
        address: '',
        selected_doctor: ''
      });
      setError(''); // Clear any existing errors
    } catch (error) {
      console.error('Error creating appointment:', error);
      setError('Failed to create appointment');
    }
  };

  // Add keyboard event handler for form submission
  const handleKeyPress = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!loginFormData.username || !loginFormData.password) {
      setLoginError(t('wrongCredentials'));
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
        body: JSON.stringify(loginFormData),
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
            username: loginFormData.username,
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
          } else if (responseData.role === 'patient') {
            router.push('/patient/dashboard');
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
        setLoginError(t('wrongCredentials'));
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
      setLoginError(t('loginError'));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginFormData({
      ...loginFormData,
      [e.target.name]: e.target.value
    });
    setLoginError('');
  };

  const openModal = () => {
    setIsLoginModalOpen(true);
    setLoginFormData({ username: '', password: '' }); // Reset form
    setLoginError(''); // Reset error
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    setTimeout(() => setIsAnimating(true), 50);
  };

  const closeModal = () => {
    setIsAnimating(false);
    document.body.style.overflow = ''; // Restore scrolling
    setTimeout(() => setIsLoginModalOpen(false), 400);
  };

  const handleFloatingAppointmentClick = () => {
    console.log('Floating appointment button clicked!');
    router.push('/appointment');
  };

  const modalStyles: Record<string, CSSProperties> = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(76, 76, 78, 0)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(0px)',
      transition: 'all 0.4s ease-in-out',
      paddingTop: '100px'
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '20px',
      padding: '30px',
      width: '90%',
      maxWidth: '400px',
      boxShadow: '0 5px 25px rgba(1, 1, 1, 0.15)',
      transform: 'translateY(-100%)',
      opacity: 0,
      transition: 'all 0.4s ease-in-out'
    },
    activeOverlay: {
      backgroundColor: 'rgba(76, 76, 78, 0.75)',
      backdropFilter: 'blur(5px)'
    },
    activeModal: {
      transform: 'translateY(0)',
      opacity: 1
    },
    title: {
      color: '#1b2b3a',
      textAlign: 'center',
      fontSize: '2em',
      fontWeight: '700',
      marginBottom: '30px'
    },
    input: {
      width: '100%',
      padding: '12px 20px',
      margin: '12px 0',
      borderRadius: '10px',
      border: '2px solid #D9D9D9',
      outline: 'none',
      fontSize: '1em',
      transition: 'border-color 0.3s ease'
    },
    button: {
      width: '100%',
      padding: '15px 20px',
      margin: '20px 0',
      borderRadius: '20px',
      border: 'none',
      backgroundColor: '#1b2b3a',
      color: '#FFFFFF',
      fontSize: '1.1em',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    error: {
      color: '#ff5c5c',
      textAlign: 'center',
      marginTop: '10px',
      fontSize: '0.9em'
    },
    signupText: {
      textAlign: 'center',
      color: '#1b2b3a',
      fontSize: '0.9em',
      marginTop: '15px'
    },
    signupLink: {
      color: '#1b2b3a',
      textDecoration: 'none',
      marginLeft: '5px',
      fontWeight: '600',
      transition: 'color 0.3s ease'
    }
  };

  return (
    <>
      {/* Scroll Progress Indicator */}
      <div className={styles.scrollIndicator}>
        <div 
          className={styles.progress} 
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      <AppHeader onLoginClick={openModal} /> {/* Pass openModal to AppHeader */}
      {isLoginModalOpen && (
        <div 
          style={{
            ...modalStyles.overlay,
            ...(isAnimating ? modalStyles.activeOverlay : {})
          }} 
          onClick={closeModal}
        >
          <div 
            style={{
              ...modalStyles.modal,
              ...(isAnimating ? modalStyles.activeModal : {})
            }} 
            onClick={e => e.stopPropagation()}
          >
            <h2 style={modalStyles.title}>{t('loginTitle')}</h2>
            <form onSubmit={handleLoginSubmit}>
              <input
                type="text"
                name="username"
                placeholder={t('username')}
                value={loginFormData.username}
                onChange={handleLoginChange}
                style={modalStyles.input}
              />
              <input
                type="password"
                name="password"
                placeholder={t('password')}
                value={loginFormData.password}
                onChange={handleLoginChange}
                style={modalStyles.input}
              />
              {loginError && <p style={modalStyles.error}>{loginError}</p>}
              <button type="submit" style={modalStyles.button}>
                {t('loginButton')}
              </button>
              <p style={modalStyles.signupText}>
                {t('dontHaveAccount')}
                <Link href="/appointment" style={modalStyles.signupLink}>{t('makeAppointment')}</Link>
              </p>
            </form>
          </div>
        </div>
      )}

      <div className={styles.section + " " + styles.main} id="home">
        <div className={styles.contentWrapper}>
          <div className={styles.textContent}>
            <h2>{t('mainTitle')}<br /><span>{t('mainSubtitle')}</span></h2>
            <h3>{t('mainDescription')}</h3>
            <a href="#appointment" className={styles.appointment}>{t('makeAppointment')}</a>
          </div>
        </div>
      </div>

      <div className={styles.section + " " + styles.about} id="about">
        <div className={styles.videoAboutWrapper}>
          <video 
            className={styles.videoAbout}
            src="/images/videooph.mp4"
            autoPlay
            muted
            loop
            playsInline
          />
          <div className={styles.videoOverlay}></div>
        </div>
        <div className={styles.contentWrapper}>
          <div className={styles.textContent}>
            <h2><span>{t('aboutUsTitle')}</span></h2>
            <h3>{t('aboutUsDescription')}</h3>

          </div>
        </div>
      </div>

      <div className={styles.section + " " + styles.cards} id="doctors">
        <h2 className={styles.title}>{t('experiencedDoctors')}</h2>
        <div className={styles.content}>
          <div className={styles.card}>
            <div className={styles.imageDoctor}>
              <Image
                src="/images/images.jpeg"
                alt={t('doctors')}
                width={250}
                height={250}
                priority
              />
            </div>
            <div className={styles.info}>
              <h3>Dr. Adam Mohamed</h3>
              <p>{t('ophthalmologySpecialist')}</p>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.imageDoctor}>
              <Image
                src="/images/images.jpeg"
                alt={t('doctors')}
                width={250}
                height={250}
                priority
              />
            </div>
            <div className={styles.info}>
              <h3>Dr. Adam Mohamed</h3>
              <p>{t('ophthalmologySpecialist')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Section */}
      <div className={styles.section} id="technology">
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>{t('technologyTitle')}</h2>
          <div className={styles.techGrid}>
            <div className={styles.techCard}>
              <Image
                src="/images/eyescanner.jpg"
                alt="Advanced Eye Scanner"
                width={300}
                height={200}
                className={styles.techImage}
              />
              <h3>{t('ScanerTitle')}</h3>
              <p>Technologie de pointe pour des diagnostics précis et rapides de la rétine et de la cornée.</p>
            </div>
            <div className={styles.techCard}>
              <Image
                src="/images/laser.jpg"
                alt="Laser Surgery"
                width={300}
                height={200}
                className={styles.techImage}
              />
              <h3>Chirurgie Laser</h3>
              <p>Équipement laser de dernière génération pour des interventions chirurgicales précises et sûres.</p>
            </div>
            <div className={styles.techCard}>
              <Image
                src="/images/imgnum.jpg"
                alt="Digital Imaging"
                width={300}
                height={200}
                className={styles.techImage}
              />
              <h3>Imagerie Numérique</h3>
              <p>Systèmes dimagerie haute résolution pour une visualisation détaillée de lœil.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Clinics Section */}
      <div className={styles.section} id="clinics">
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>{t('ourClinics')}</h2>
          <p className={styles.sectionSubtitle}>{t('clinicsSubtitle')}</p>
          
          <div className={styles.clinicsGrid}>
            {/* El Karania Clinic */}
            <div className={styles.clinicCard}>
              <div className={styles.clinicImage}>
                <Image
                  src="/images/elkaraniaPng.png"
                  alt="Clinique El Karania"
                  width={300}
                  height={200}
                  className={styles.clinicImg}
                />
                <div className={styles.clinicBadge}>
                  <span className={styles.badgeText}>{t('mainClinic')}</span>
                </div>
              </div>
              
              <div className={styles.clinicContent}>
                <h3 className={styles.clinicName}>Clinique El Karania</h3>
                <p className={styles.clinicDescription}>
                  {t('elKaraniaDescription')}
                </p>
                
                <div className={styles.clinicServices}>
                  <h4>{t('services')}</h4>
                  <ul className={styles.servicesList}>
                    <li>{t('ophthalmology')}</li>
                    <li>{t('refractiveSurgery')}</li>
                    <li>{t('retinalSurgery')}</li>
                    <li>{t('pediatricOphthalmology')}</li>
                    <li>{t('glaucomaTreatment')}</li>
                  </ul>
                </div>
                
                <div className={styles.clinicContact}>
                  <div className={styles.contactInfo}>
                    <div className={styles.contactItem}>
                      <FontAwesomeIcon icon={faLocationDot} />
                      <span>Hay BENSOUNA Chlef - Algerie</span>
                    </div>
                    <div className={styles.contactItem}>
                      <FontAwesomeIcon icon={faPhone} />
                      <span>0220 64 88 88</span>
                    </div>
                    <div className={styles.contactItem}>
                      <FontAwesomeIcon icon={faEnvelope} />
                      <span>clinicElkarania@gmail.com</span>
                    </div>
                  </div>
                </div>
                
                <div className={styles.clinicActions}>
                  <Link href="/clinic/el-karania" className={styles.viewClinicBtn}>
                    {t('viewClinic')} <span>→</span>
                  </Link>
                  <Link href="/#appointment" className={styles.bookAppointmentBtn}>
                    {t('bookAppointment')}
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Add More Clinics Placeholder */}
            <div className={styles.addClinicCard}>
              <div className={styles.addClinicContent}>
                <div className={styles.addClinicIcon}>
                  <FontAwesomeIcon icon={faPlus} />
                </div>
                <h3>{t('addNewClinic')}</h3>
                <p>{t('addClinicDescription')}</p>
                <button className={styles.addClinicBtn}>
                  {t('contactUs')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resources Section - Modern Compact Design */}
      <div className={styles.section} id="resources">
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>{t('resources')}</h2>
          
          <div className={styles.resourcesGrid}>
            {/* All Blogs Card */}
            <div className={styles.blogsCard}>
              <h3 className={styles.blogsTitle}>{t('latestArticles')}</h3>
              <div className={styles.blogsList}>
                <Link href="/blog/eye-care-tips" className={styles.blogItem}>
                  <div className={styles.blogImage}>
                    <Image
                      src="/images/blog1.jpg"
                      alt="Eye Care Tips"
                      width={120}
                      height={80}
                      className={styles.blogImg}
                    />
                  </div>
                  <div className={styles.blogText}>
                    <h4>Tips for Good Eye Health</h4>
                    <p>Discover the best practices to maintain healthy eyes and prevent common vision problems.</p>
                    <span className={styles.blogDate}>March 15, 2024</span>
                  </div>
                </Link>
                
                <Link href="/blog/refractive-surgery" className={styles.blogItem}>
                  <div className={styles.blogImage}>
                    <Image
                      src="/images/blog2.jpg"
                      alt="Refractive Surgery"
                      width={120}
                      height={80}
                      className={styles.blogImg}
                    />
                  </div>
                  <div className={styles.blogText}>
                    <h4>Advances in Refractive Surgery</h4>
                    <p>New technologies revolutionizing eye surgery and vision correction procedures.</p>
                    <span className={styles.blogDate}>March 10, 2024</span>
                  </div>
                </Link>
                
                <Link href="/blog/children-eye-health" className={styles.blogItem}>
                  <div className={styles.blogImage}>
                    <Image
                      src="/images/blog3.jpg"
                      alt="Children's Eye Health"
                      width={120}
                      height={80}
                      className={styles.blogImg}
                    />
                  </div>
                  <div className={styles.blogText}>
                    <h4>Children's Eye Health</h4>
                    <p>How to take care of your children's eyes from an early age and prevent vision problems.</p>
                    <span className={styles.blogDate}>March 5, 2024</span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Downloadable Guides */}
            <div className={styles.downloadableGuides}>
              <h3 className={styles.guidesTitle}>{t('eyeCareGuides')}</h3>
              <p className={styles.guidesSubtitle}>Download our comprehensive guides</p>
              <div className={styles.guidesList}>
                <a href="/guides/pre-appointment-guide.pdf" download className={styles.guideItem}>
                  <div className={styles.guideIcon}>
                    <FontAwesomeIcon icon={faCalendarCheck} />
                  </div>
                  <div className={styles.guideText}>
                    <h4>Pre-Appointment Guide</h4>
                    <p>Prepare for your visit</p>
                    <span className={styles.downloadText}>Download PDF</span>
                  </div>
                  <div className={styles.downloadIcon}>
                    <FontAwesomeIcon icon={faDownload} />
                  </div>
                </a>
                
                <a href="/guides/post-surgery-care-guide.pdf" download className={styles.guideItem}>
                  <div className={styles.guideIcon}>
                    <FontAwesomeIcon icon={faUserMd} />
                  </div>
                  <div className={styles.guideText}>
                    <h4>Post-Surgery Care</h4>
                    <p>Recovery guidelines</p>
                    <span className={styles.downloadText}>Download PDF</span>
                  </div>
                  <div className={styles.downloadIcon}>
                    <FontAwesomeIcon icon={faDownload} />
                  </div>
                </a>
                
                <a href="/guides/daily-eye-care-guide.pdf" download className={styles.guideItem}>
                  <div className={styles.guideIcon}>
                    <FontAwesomeIcon icon={faClock} />
                  </div>
                  <div className={styles.guideText}>
                    <h4>Daily Eye Care</h4>
                    <p>Routine practices</p>
                    <span className={styles.downloadText}>Download PDF</span>
                  </div>
                  <div className={styles.downloadIcon}>
                    <FontAwesomeIcon icon={faDownload} />
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Section */}
      <div className={styles.section + ' ' + styles.appoinSec} id="appointment">
        <div className={styles.heroGlass}>
          <h1 className={styles.heroTitle}>Book Your Appointment</h1>
          <p className={styles.heroSubtitle}>Schedule your visit with our experienced medical professionals. We're here to provide you with the best healthcare services.</p>
          <div className={styles.featuresRow}>
            <div className={styles.featureCard}>
              <FontAwesomeIcon icon={faCalendarCheck} className={styles.featureIcon} />
              <h3>Easy Scheduling</h3>
              <p>Book appointments at your convenience</p>
            </div>
            <div className={styles.featureCard}>
              <FontAwesomeIcon icon={faClock} className={styles.featureIcon} />
              <h3>Flexible Hours</h3>
              <p>Available during extended hours</p>
            </div>
            <div className={styles.featureCard}>
              <FontAwesomeIcon icon={faUserMd} className={styles.featureIcon} />
              <h3>Expert Doctors</h3>
              <p>Experienced medical professionals</p>
            </div>
          </div>
          <Link href="/appointment" className={styles.heroButton}>Book Now</Link>
        </div>
      </div>

      {/* Contact Section */}
      <div className={styles.section} id="contact">
        <div className={styles.contactFlexContainer}>
          <div className={styles.contactLeft}>
            <h1 className={styles.title}>APPOINTMENT VISIT</h1>
            <h2 className={styles.contactTitle}>Contact Us</h2>
            <p className={styles.contactDesc}>
              Our teams are here to answer all your questions, whether you want to learn more about our services or schedule a consultation appointment.
            </p>
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=clinicElkarania@gmail.com" target="_blank" rel="noopener noreferrer" className={styles.emailButton}>
              <FontAwesomeIcon icon={faEnvelope} />
              Send an Email
            </a>
          </div>
          
          <div className={styles.contactRight}>
            <div className={styles.contactInfo}>
              <div className={styles.contactItem}>
                <FontAwesomeIcon icon={faLocationDot} />
                <p>Hay BENSOUNA Chlef - Algerie a cote de lhopital soeurs BEDJ</p>
              </div>

              <div className={styles.contactItem}>
                <FontAwesomeIcon icon={faClock} />
                <div>
                  <p>Samedi au Jeudi: 08H à 22H.</p>
                  <p>Vendredi: 15H à 20H.</p>
                </div>
              </div>

              <div className={styles.contactItem}>
                <div className={styles.contactPhones}>
                  <div>
                    <h4><FontAwesomeIcon icon={faPhone} /> Rendez-vous de consultation</h4>
                    <a href="tel:0220648888">0220 64 88 88</a>
                    <a href="tel:0550990315">0550 99 03 15</a>
                    <a href="tel:0550990316">0550 99 03 16</a>
                    <a href="tel:0550990317">0550 99 03 17</a>
                  </div>
                  <div>
                    <h4><FontAwesomeIcon icon={faPhone} /> Service de chirurgie</h4>
                    <a href="tel:0550990319">0550 99 03 19</a>
                  </div>
                  <div>
                    <h4><FontAwesomeIcon icon={faPhone} /> Service de chirurgie réfractive</h4>
                    <a href="tel:0550990318">0550 99 03 18</a>
                  </div>
                  <div>
                    <h4><FontAwesomeIcon icon={faPhone} /> Service dexploration</h4>
                    <a href="tel:0550990318">0550 99 03 18</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.mapContainer}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3197.2475807796547!2d3.0193934!3d36.7503657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb3c1a9e2d8cd%3A0x8b2476d307ace4d5!2sClinique%20Hamouche!5e0!3m2!1sen!2sdz!4v1635959562000!5m2!1sen!2sdz"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
          ></iframe>
        </div>
      </div>

      {/* Floating Appointment Button */}
      <button 
        className={styles.floatingAppointmentButton}
        onClick={handleFloatingAppointmentClick}
        aria-label="Make Appointment"
      >
        <span className={styles.text}>{t('makeAppointment')}</span>
      </button>

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerLeft}>
            <div className={styles.footerBrand}>
              <Image
                src="/images/footerLogo.png"
                alt="Clinique El Karania"
                width={80}
                height={80}
                className={styles.footerLogo}
              />
              <h2 className={styles.footerSlogan}>Your <span>Vision</span>, Our <span>Mission</span> 👁️</h2>
            </div>
            <div className={styles.footerContact}>
              <div className={styles.contactGroup}>
                <h3>Rendez-vous de consultation</h3>
                <a href="tel:0220648888">
                <FontAwesomeIcon icon={faTeletype} />
                  0220 64 88 88
                </a>
                <a href="tel:0550990315"><FontAwesomeIcon icon={faPhone} />0550 99 03 15</a>
                <a href="tel:0550990316"><FontAwesomeIcon icon={faPhone} />0550 99 03 16</a>
                <a href="tel:0550990317"><FontAwesomeIcon icon={faPhone} />0550 99 03 17</a>
              </div>
              <div className={styles.contactGroup}>
                <h3>Service de chirurgie</h3>
                <a href="tel:0550990319"><FontAwesomeIcon icon={faPhone} />0550 99 03 19</a>
              </div>
              <div className={styles.contactGroup}>
                <h3>Service de chirurgie réfractive</h3>
                <a href="tel:0550990318"><FontAwesomeIcon icon={faPhone} />0550 99 03 18</a>
              </div>
              <div className={styles.contactGroup}>
                <h3>Service dexploration</h3>
                <a href="tel:0550990318"><FontAwesomeIcon icon={faPhone} />0550 99 03 18</a>
              </div>
            </div>
          </div>
          <div className={styles.footerRight}>
            <div className={styles.footerInfo}>
              <a href="https://mail.google.com/mail/?view=cm&fs=1&to=clinicElkarania@gmail.com" target="_blank" rel="noopener noreferrer" className={styles.footerEmail}>
                <FontAwesomeIcon icon={faEnvelope} />
                clinicElkarania@gmail.com
              </a>
              <a href="#" className={styles.footerAddress}>
                <FontAwesomeIcon icon={faLocationDot} />
                Hay BENSOUNA Chlef - Algerie a cote de lhopital soeurs BEDJ
              </a>
            </div>

          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2025 Clinique El Karania - Tous droits réservés.</p>
        </div>
      </div>
    </>
  );
}

export default Home;