"use client";

import React from 'react';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import styles from './TheIdea.module.scss';
import cn from 'clsx';

const TheIdea: React.FC = () => {
  const theIdeaRef = useScrollReveal<HTMLDivElement>();
  const catsRef = useScrollReveal<HTMLDivElement>({ threshold: 0.5 });
  const cats2Ref = useScrollReveal<HTMLDivElement>({ threshold: 0.5 });

  return (
    <section ref={theIdeaRef} className={cn(styles.container, 'reveal')} id="theidea" data-reveal="scale_0-5">
      <div
        className={styles.theIdea}
      >
        <div className={styles.title}>
          <div className={styles.the}>the</div>
          <div className={styles.idea} />
          <div className={styles.project}>of the project</div>
        </div>
        <div className={styles.info}>
          <div ref={catsRef} className={cn(styles.left, 'reveal')} data-reveal="left_200px">
            <div className={styles.img} />
            <div className={styles.desc1}>
              meow meow meow?
              <br />
              <br />
							//Hey, White kitty, don’t you think that it would be nice to make
              a platform where students could practice their English by talking
              on different topics?
            </div>
            <div className={styles.desc2}>
              meow meow!
              <br />
              <br />
							//Yeah, Black kitty, i guess it’s a good idea!
            </div>
          </div>
          <div ref={cats2Ref} className={cn(styles.right, 'reveal')} data-reveal="right_200px">
            <div className={styles.desc}>
              The IdeaCast was made by students for other students to use. We
              think, that learning English is actually fun and really
              interesting. And we want to show .... blah blah blah что-нибудь
              можно придумать для этого текста
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TheIdea;
