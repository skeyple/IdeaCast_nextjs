"use client";

import React from 'react';
import styles from './AboutUs.module.scss';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import cn from 'clsx';

const AboutUs: React.FC = () => {
  const aboutUsRef = useScrollReveal<HTMLHeadingElement>();

  return (
    <section className={styles.container} id="aboutus">
      <div
        ref={aboutUsRef}
        className={cn(styles.aboutUs, 'reveal')} data-reveal="up_100px"
      >
        <div className={styles.icon} />
        <div className={styles.info}>
          <div className={styles.wrap}>
            <div className={styles.ic} />
            <div className={styles.text}>we can place some text from here</div>
          </div>
        </div>
      </div>
    </section >
  );
};

export default AboutUs;
