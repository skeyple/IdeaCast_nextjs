import React from 'react';
import { useCursor } from '@/hooks/useCursor';
import styles from './Cursor.module.scss';

const Cursor: React.FC = () => {
  const { dotRef, ringRef, micRef } = useCursor();

  return (
    <>
      <div ref={dotRef} className={styles.dot} />
      <div ref={ringRef} className={styles.ring} />
      <svg
        ref={micRef}
        className={styles.mic}
        width="16"
        height="20"
        viewBox="0 0 16 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="4" y="1" width="8" height="11" rx="4" fill="white" opacity="0.9" />
        <path d="M1 9C1 12.866 4.13401 16 8 16C11.866 16 15 12.866 15 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        <line x1="8" y1="16" x2="8" y2="19" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        <line x1="5" y1="19" x2="11" y2="19" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
      </svg>
    </>
  );
};

export default Cursor;