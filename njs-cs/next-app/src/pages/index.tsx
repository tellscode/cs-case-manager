import Head from 'next/head'
import Image from 'next/image'
import styles from '../styles/Home.module.css'

import { useState } from 'react';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import PopupAuth from '../components/popups/Auth.tsx'

export default function Home() {

  const [authOpen, setAuthOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [effectActive, setEffectActive] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setEffectActive(true);
    }, 1500);
    return () => clearTimeout(timeout);
  }, []);

  const togglePopup = () => {
    setAuthOpen(authOpen === false ? true : false)
    setIsVisible(isVisible === false ? true : false)
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>welcome to t3lls</title>
        <link rel="icon" href="https://data.t3l.ls/media/t3.ico" />
      </Head>

      <main className={styles.body}>
        <div className={styles.videocontainer}>
          <video muted autoPlay playsInline>
              <source src="https://data.t3l.ls/media/LogoMove2s.mp4" type="video/mp4"></source>
              <p>Your browser doesn't support HTML5 video. Here is a <a href="https://data.t3l.ls/media/t3lls.mp4">link to the video</a> instead.</p>
          </video>
          <p id="fade-in" className={`${styles.pfade} ${effectActive ? styles.active : ''}`}>Get started by loging in <a className={styles.a} onClick={togglePopup} >here</a></p>
        </div>

        

        <AnimatePresence>
        {authOpen && (
          <motion.div 
            className={styles.unfocusButton} 
            onClick={togglePopup}
            initial={{ opacity: 0, scale: 0.9, y: -100 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, scale: 0.9, y: 100, transition: { duration: 0.25 } }}
          >
            <div className={styles.unfocusInside} onClick={e => e.stopPropagation()}>
              <PopupAuth/>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </main>
    </div>
  )
}