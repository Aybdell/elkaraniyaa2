'use client';
import { createTranslation } from '@/utils/i18n';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faLocationDot, 
  faPhone, 
  faEnvelope, 
  faClock, 
  faUserMd, 
  faEye, 
  faGlasses, 
  faHeart, 
  faStar,
  faArrowLeft,
  faCalendarCheck,
  faMapMarkerAlt,
  faPhoneAlt,
  faEnvelopeOpen
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import styles from './page.module.css';

const ElKaraniaClinic = () => {
  const { t } = createTranslation();
  const [activeTab, setActiveTab] = useState('overview');

  const services = [
    {
      icon: faEye,
      title: t('ophthalmology'),
      description: t('ophthalmologyDesc'),
      features: [t('eyeExam'), t('diagnosis'), t('treatment')]
    },
    {
      icon: faGlasses,
      title: t('refractiveSurgery'),
      description: t('refractiveSurgeryDesc'),
      features: [t('lasik'), t('prk'), t('smile')]
    },
    {
      icon: faHeart,
      title: t('retinalSurgery'),
      description: t('retinalSurgeryDesc'),
      features: [t('vitrectomy'), t('retinalDetachment'), t('macularSurgery')]
    },
    {
      icon: faUserMd,
      title: t('pediatricOphthalmology'),
      description: t('pediatricOphthalmologyDesc'),
      features: [t('childEyeExam'), t('strabismus'), t('amblyopia')]
    }
  ];

  const doctors = [
    {
      name: "Dr. Ahmed Benali",
      specialty: t('ophthalmologySpecialist'),
      image: "/images/doctor1.jpg",
      experience: "15+ years",
      rating: 4.9
    },
    {
      name: "Dr. Fatima Zohra",
      specialty: t('retinalSpecialist'),
      image: "/images/doctor2.jpg",
      experience: "12+ years",
      rating: 4.8
    },
    {
      name: "Dr. Mohamed Kaci",
      specialty: t('pediatricOphthalmologist'),
      image: "/images/doctor3.jpg",
      experience: "10+ years",
      rating: 4.7
    }
  ];

  const facilities = [
    {
      title: t('modernEquipment'),
      description: t('modernEquipmentDesc'),
      image: "/images/equipment.jpg"
    },
    {
      title: t('comfortableEnvironment'),
      description: t('comfortableEnvironmentDesc'),
      image: "/images/environment.jpg"
    },
    {
      title: t('emergencyCare'),
      description: t('emergencyCareDesc'),
      image: "/images/emergency.jpg"
    }
  ];

  return (
    <div className={styles.clinicPage}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <Image
            src="/images/elkaraniaPng.png"
            alt="Clinique El Karania"
            width={1200}
            height={600}
            className={styles.heroImage}
          />
          <div className={styles.heroOverlay}></div>
        </div>
        
        <div className={styles.heroContent}>
          <Link href="/#clinics" className={styles.backButton}>
            <FontAwesomeIcon icon={faArrowLeft} />
            {t('backToClinics')}
          </Link>
          
          <div className={styles.heroText}>
            <h1 className={styles.clinicTitle}>Clinique El Karania</h1>
            <p className={styles.clinicSubtitle}>{t('elKaraniaHeroSubtitle')}</p>
            <div className={styles.clinicStats}>
              <div className={styles.stat}>
                <span className={styles.statNumber}>15+</span>
                <span className={styles.statLabel}>{t('yearsExperience')}</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>50K+</span>
                <span className={styles.statLabel}>{t('patientsTreated')}</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>4.9</span>
                <span className={styles.statLabel}>{t('patientRating')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className={styles.tabNavigation}>
        <div className={styles.container}>
          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              {t('overview')}
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'services' ? styles.active : ''}`}
              onClick={() => setActiveTab('services')}
            >
              {t('services')}
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'doctors' ? styles.active : ''}`}
              onClick={() => setActiveTab('doctors')}
            >
              {t('doctors')}
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'facilities' ? styles.active : ''}`}
              onClick={() => setActiveTab('facilities')}
            >
              {t('facilities')}
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'contact' ? styles.active : ''}`}
              onClick={() => setActiveTab('contact')}
            >
              {t('contact')}
            </button>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <div className={styles.content}>
        <div className={styles.container}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <section className={styles.overviewSection}>
              <div className={styles.overviewGrid}>
                <div className={styles.overviewText}>
                  <h2>{t('aboutElKarania')}</h2>
                  <p>{t('elKaraniaDescription')}</p>
                  <p>{t('elKaraniaMission')}</p>
                  
                  <div className={styles.highlights}>
                    <div className={styles.highlight}>
                      <FontAwesomeIcon icon={faStar} />
                      <span>{t('excellenceInCare')}</span>
                    </div>
                    <div className={styles.highlight}>
                      <FontAwesomeIcon icon={faUserMd} />
                      <span>{t('experiencedTeam')}</span>
                    </div>
                    <div className={styles.highlight}>
                      <FontAwesomeIcon icon={faEye} />
                      <span>{t('advancedTechnology')}</span>
                    </div>
                  </div>
                </div>
                
                <div className={styles.overviewImage}>
                  <Image
                    src="/images/clinic-interior.jpg"
                    alt="Clinic Interior"
                    width={500}
                    height={400}
                    className={styles.interiorImage}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Services Tab */}
          {activeTab === 'services' && (
            <section className={styles.servicesSection}>
              <h2>{t('ourServices')}</h2>
              <div className={styles.servicesGrid}>
                {services.map((service, index) => (
                  <div key={index} className={styles.serviceCard}>
                    <div className={styles.serviceIcon}>
                      <FontAwesomeIcon icon={service.icon} />
                    </div>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ul className={styles.serviceFeatures}>
                      {service.features.map((feature, idx) => (
                        <li key={idx}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Doctors Tab */}
          {activeTab === 'doctors' && (
            <section className={styles.doctorsSection}>
              <h2>{t('ourDoctors')}</h2>
              <div className={styles.doctorsGrid}>
                {doctors.map((doctor, index) => (
                  <div key={index} className={styles.doctorCard}>
                    <div className={styles.doctorImage}>
                      <Image
                        src={doctor.image}
                        alt={doctor.name}
                        width={200}
                        height={200}
                        className={styles.doctorImg}
                      />
                    </div>
                    <div className={styles.doctorInfo}>
                      <h3>{doctor.name}</h3>
                      <p className={styles.doctorSpecialty}>{doctor.specialty}</p>
                      <p className={styles.doctorExperience}>{doctor.experience}</p>
                      <div className={styles.doctorRating}>
                        <FontAwesomeIcon icon={faStar} />
                        <span>{doctor.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Facilities Tab */}
          {activeTab === 'facilities' && (
            <section className={styles.facilitiesSection}>
              <h2>{t('ourFacilities')}</h2>
              <div className={styles.facilitiesGrid}>
                {facilities.map((facility, index) => (
                  <div key={index} className={styles.facilityCard}>
                    <div className={styles.facilityImage}>
                      <Image
                        src={facility.image}
                        alt={facility.title}
                        width={400}
                        height={250}
                        className={styles.facilityImg}
                      />
                    </div>
                    <div className={styles.facilityContent}>
                      <h3>{facility.title}</h3>
                      <p>{facility.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Contact Tab */}
          {activeTab === 'contact' && (
            <section className={styles.contactSection}>
              <h2>{t('contactUs')}</h2>
              <div className={styles.contactGrid}>
                <div className={styles.contactInfo}>
                  <div className={styles.contactCard}>
                    <div className={styles.contactIcon}>
                      <FontAwesomeIcon icon={faMapMarkerAlt} />
                    </div>
                    <div className={styles.contactDetails}>
                      <h3>{t('address')}</h3>
                      <p>Hay BENSOUNA Chlef - Algerie</p>
                    </div>
                  </div>
                  
                  <div className={styles.contactCard}>
                    <div className={styles.contactIcon}>
                      <FontAwesomeIcon icon={faPhoneAlt} />
                    </div>
                    <div className={styles.contactDetails}>
                      <h3>{t('phone')}</h3>
                      <p>0220 64 88 88</p>
                    </div>
                  </div>
                  
                  <div className={styles.contactCard}>
                    <div className={styles.contactIcon}>
                      <FontAwesomeIcon icon={faEnvelopeOpen} />
                    </div>
                    <div className={styles.contactDetails}>
                      <h3>{t('email')}</h3>
                      <p>clinicElkarania@gmail.com</p>
                    </div>
                  </div>
                  
                  <div className={styles.contactCard}>
                    <div className={styles.contactIcon}>
                      <FontAwesomeIcon icon={faClock} />
                    </div>
                    <div className={styles.contactDetails}>
                      <h3>{t('workingHours')}</h3>
                      <p>{t('workingHoursDesc')}</p>
                    </div>
                  </div>
                </div>
                
                <div className={styles.contactActions}>
                  <Link href="/#appointment" className={styles.bookAppointmentBtn}>
                    <FontAwesomeIcon icon={faCalendarCheck} />
                    {t('bookAppointment')}
                  </Link>
                  
                  <a href="https://wa.me/213220648888" className={styles.whatsappBtn}>
                    <FontAwesomeIcon icon={faWhatsapp} />
                    {t('contactWhatsApp')}
                  </a>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ElKaraniaClinic; 