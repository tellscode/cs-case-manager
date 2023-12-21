import styles from './welcome.module.css';
import { useState, useEffect } from 'react';

const VIDEO_SOURCE_URL = 'https://data.t3l.ls/media/LogoMove2s.mp4';

export default function Welcome({ authPopup, rAuthPopup }) {
  const [localAuthPopup, setLocalAuthPopup] = useState(false);
  const [effectActive, setEffectActive] = useState(false);
  const [effect2Active, setEffect2Active] = useState(false);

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
    setTimeout(() => {
      setEffect2Active(true);
    }, 1400);
  }, []);

  return (
    <div className={styles.videocontainer}>
      <video muted autoPlay playsInline>
        <source src={VIDEO_SOURCE_URL} type="video/mp4" />
        <p>
          Your browser doesn't support HTML5 video. Here is a{' '}
          <a href={VIDEO_SOURCE_URL}>link to the video</a> instead.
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