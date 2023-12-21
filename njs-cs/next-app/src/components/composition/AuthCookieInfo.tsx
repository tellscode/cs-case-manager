import styles from '../../styles/Home.module.css'

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Auth from '../popups/Auth'
import FormCookie from '../popups/forms/FormCookie'
import Info from '../popups/Info'



export default function AuthCookieInfo({ authPopup, rAuthPopup, loginMessage, rLoginMessage, cookieMessage, rCookieMessage }) {

  // - - - - - Cookie Toggle - - - - -
  const [cookie, setCookie] = useState(false)
  const [cookieReady, setCookieReady] = useState(true)
  
  // local authPopup utility
  const [localAuthPopup, setLocalAuthPopup] = useState(false)
  useEffect(() => {
    rAuthPopup(localAuthPopup)
  }, [localAuthPopup]);
  useEffect(() => {
    setLocalAuthPopup(authPopup)
  }, [authPopup])
  
  // mark start of cookie animation
  useEffect(() => {
    if (cookie == true) {
      setCookieReady(false)
    }
  }, [cookie]);

  // utility including popup close
  useEffect(() => {
    if (cookieMessage === "declined") {
      rAuthPopup(false)
    }
  }, [cookieMessage]);

  console.log(authPopup, cookieReady, cookieMessage)

  return (
    <div className={styles.container}>
      <div>
        <AnimatePresence>
          {authPopup && cookieReady && cookieMessage == "accepted" && (
            <motion.div 
              className={styles.unfocusButton} 
              onClick={() => setLocalAuthPopup(false)}
              initial={{ opacity: 0, scale: 0.9, y: -100 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25 } }}
              exit={{ opacity: 0, scale: 0.9, y: 100, transition: { duration: 0.25 } }}
              onAnimationComplete={() => setCookieReady(true)}
            >
              <div className={styles.unfocusInside} onClick={e => e.stopPropagation()}>
                <Auth rLoginMessage={rLoginMessage}/>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div>
        <AnimatePresence>
          {authPopup && loginMessage.message && (
            <motion.div
              className={styles.infoMessage}
              initial={{ opacity: 0, y: -100 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
            >
              <Info message={loginMessage.message} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div>
        <AnimatePresence>
          {authPopup && cookieMessage != "accepted" && (
            <motion.div 
              className={styles.unfocusButton} 
              onClick={() => setLocalAuthPopup(false)}
              initial={{ opacity: 0, scale: 0.9, y: -100 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25 } }}
              exit={{ opacity: 0, scale: 0.9, y: 100, transition: { duration: 0.25 } }}
              onAnimationComplete={() => setCookieReady(true)}
            >
              <div className={styles.unfocusInside2} onClick={e => e.stopPropagation()}>
                <FormCookie cookieMessage={cookieMessage} rCookieMessage={rCookieMessage}/>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}