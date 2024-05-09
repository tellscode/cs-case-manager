import styles from './application.module.css'

import React, { useState, useEffect} from 'react';

import Table from '../elements/table/Table';
import Logout from '../popups/forms/Logout';

export default function Application({ login, rLogin }) {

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
      <Table/>
      <div className={styles.table}>
        <Logout login={login} rLogin={rLogin}/>
      </div>
    </div>
  );
}