import styles from './welcome.module.css';
import { useState, useEffect } from 'react';

export default function Welcome({ authPopup, rAuthPopup, vidPath }) {
  const [localAuthPopup, setLocalAuthPopup] = useState(false);
  const [effectActive, setEffectActive] = useState(false);

  // local authPopup utility
  useEffect(() => {
    rAuthPopup(localAuthPopup);
  }, [localAuthPopup]);
  
  // local authPopup utility
  useEffect(() => {
    setLocalAuthPopup(authPopup);
  }, [authPopup]);

  // Fade In Effect
  useEffect(() => {
    setTimeout(() => {
      setEffectActive(true);
    }, 1800);
  }, []);

  return (
    <div className={styles.videocontainer}>
      <video muted autoPlay playsInline>
        <source src={vidPath} type="video/mp4" />
        <p>
          Your browser doesn't support HTML5 video. Here is a <a href={vidPath}>link to the video</a> instead.
        </p>
      </video>
      <div className={styles.footer}>
        <p
          id="fade-bot"
          className={`${styles.fade_bot} ${effectActive ? styles.active : ''}`}
        >
          Get started by logging in{' '}
          <a className={styles.a} onClick={() => setLocalAuthPopup(true)}>
            here
          </a>
          .
        </p>
      </div>   
    </div>
  );
}