"use client";

import React from 'react';
import { useNavScroll } from '@/hooks/useNavScroll';
import styles from './Nav.module.scss';
import { IconLeft, IconRight } from './icons';

const NAV_LINKS = [
  { id: 'podcasts', label: 'podcasts' },
  { id: 'theidea', label: 'the idea' },
  { id: 'aboutus', label: 'about us' },
  { id: 'support', label: 'support' },
  { id: 'links', label: 'links' },
];

const Nav: React.FC = () => {
  const { scrolled, opacity } = useNavScroll();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <nav
        className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}
        style={{ '--nav-shadow-opacity': opacity } as React.CSSProperties}
      >
        <ul className={styles.links}>
          {NAV_LINKS.map(({ id, label }) => (
            <li key={id}>
              <button
                className={styles.link}
                onClick={() => scrollTo(id)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.after}>
        <div className={styles.left}><IconLeft w={50} h={50} /></div>
        <div className={styles.right}><IconRight w={50} h={50} /></div>
      </div>
    </>
  );
};

export default Nav;