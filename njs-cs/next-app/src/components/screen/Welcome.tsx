import styles from './welcome.module.css'

import React, { useState, useEffect} from 'react';

export default function Welcome({ toggleAuthPopup }) {

  const [effectActive, setEffectActive] = useState(false);

  // Fade In Effect
  useEffect(() => {
    const timeout = setTimeout(() => {
      setEffectActive(true);
    }, 1500);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className={styles.videocontainer}>
        <video muted autoPlay playsInline>
            <source src="https://data.t3l.ls/media/LogoMove2s.mp4" type="video/mp4"></source>
            <p>Your browser doesn't support HTML5 video. Here is a <a href="https://data.t3l.ls/media/t3lls.mp4">link to the video</a> instead.</p>
        </video>
        <p id="fade-in" className={`${styles.pfade} ${effectActive ? styles.active : ''}`}>Get started by loging in <a className={styles.a} onClick={toggleAuthPopup} >here</a></p>
    </div>
  );
}