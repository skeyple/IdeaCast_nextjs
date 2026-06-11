import React from 'react';
import styles from './Footer.module.scss';

const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <div className={styles.icon} />
    <div className={styles.text}>made in ISPU</div>
  </footer>
);

export default Footer;
