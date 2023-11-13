import styles from './application.module.css'

import React, { useState, useEffect} from 'react';

export default function Application({ }) {

  const [effectActive, setEffectActive] = useState(false);

  // Fade In Effect
  useEffect(() => {
    const timeout = setTimeout(() => {
      setEffectActive(true);
    }, 1500);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className={styles.app}>
      You are logged in!<br></br><br></br>You're in the App.
    </div> 
  );
}