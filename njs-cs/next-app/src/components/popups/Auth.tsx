import Head from 'next/head'
import Image from 'next/image'
import styles from './auth.module.css'

import React, { useState, useEffect, createContext } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import LoginForm from './forms/FormLogin.tsx';
import RegisterForm from './forms/FormRegister.tsx';

export default function Home({ returnLoginMessage }) {
  
  const [form, setForm] = useState('login');
  const [switchOk, setSwitchOk] = useState(true);

  const [effectActive, setEffectActive] = useState(false);
  const [messages, setMessages] = useState([]); // [{message: 'test', type: 'error'}]

  const toggleForm = () => {
    setSwitchOk(false);
    setForm(form === 'login' ? 'register' : 'login');
  };

  const toggleSwitchOk = () => {
    setSwitchOk(true);
  }

  const handleAnimationComplete = () => {
    console.log('Animation completed');
    // Do something here after the animation has completed
  }

  useEffect(() => {
    const wait = async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      setEffectActive(true);
    }
    wait();
  }, []);

  return (
    <div>
      <AnimatePresence>
        {switchOk && form === 'register' && (
          <motion.div
            className={styles.combined}
            key="register"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.33 } }}
            exit={{ opacity: 0, transition: { duration: 0.33 } }}
            onAnimationComplete={toggleSwitchOk}
          >
            <RegisterForm returnLoginMessage={returnLoginMessage}/>
            <div className={styles.tag}>
              or <a className={styles.a} onClick={toggleForm}>sign in</a> with an existing account
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {switchOk && form === 'login' && (
          <motion.div
            className={styles.combined}
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.33 } }}
            exit={{ opacity: 0, transition: { duration: 0.33 } }}
            onAnimationComplete={toggleSwitchOk}
          >
            <LoginForm returnLoginMessage={returnLoginMessage}/>
            <div className={styles.tag}>
              or <a className={styles.a} onClick={toggleForm}>sign up</a> for a new account
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}