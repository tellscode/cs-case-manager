import Head from 'next/head'
import styles from '../styles/Home.module.css'

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Welcome from '../components/screen/Welcome'
import Application from '../components/screen/Application'

import PopupAuth from '../components/popups/Auth'

import Info from '../components/popups/Info'

export default function Home() {

  // - - - - - Application Toggle - - - - -
  const [applicationOpen, setApplicationOpen] = useState(false)
  const [applicationSwitchOk, setApplicationSwitchOk] = useState(true);

  const setAppForm = (boolean) => {
    setApplicationSwitchOk(false);
    setApplicationOpen(boolean)
  };

  const toggleSwitchOk = () => {
    setApplicationSwitchOk(true);
  }

  // - - - - - Popup Auth Toggle - - - - -
  const [popupAuthOpen, setPopupAuthOpen] = useState(false)
  const toggleAuthPopup = () => {
    setPopupAuthOpen(popupAuthOpen === false ? true : false)
  }

  const [loginMessage, setLoginMessage] = useState({message: '', type: ''})
  const sLoginMessage = (message) => {
    setLoginMessage(message)
  }

  // - - - - - Token Login - - - - -

  async function universalAPI(url, data) {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
  }

  async function tokenLogin() {
    let rsp = await universalAPI('/api/auth/checkLoginToken', {})

    if (rsp.usermessage == "You are logged in!") {
      return true;
    } else {
      return false;
    }
  }

  // - - - - - useEffect - - - - -
  useEffect(() => {
    (async () => {
      if (await tokenLogin()) {
        setTimeout(() => {
          setAppForm(true)
        }, 2000);
      }
    })()
  }, [])

  useEffect(() => {
    if (loginMessage.message == "You are logged in!") {
      setTimeout(() => {
        toggleAuthPopup()
        setAppForm(true)
      }, 1250);
    }
  }, [loginMessage])

  return (
    <div className={styles.container}>
      <Head>
        <title>welcome to t3lls</title>
        <link rel="icon" href="https://data.t3l.ls/media/t3.ico" />
      </Head>

      <main className={styles.body}>
        <div>
          {console.log("THERE WE GO")}
          {console.log(applicationSwitchOk)}
          {console.log(applicationOpen)}
          <AnimatePresence>
            {applicationSwitchOk && !applicationOpen && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.33 } }}
                exit={{ opacity: 0, transition: { duration: 0.33 } }}
                onAnimationComplete={toggleSwitchOk}
              >
                <Welcome toggleAuthPopup={toggleAuthPopup}/>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {applicationSwitchOk && applicationOpen && (
              <motion.div
                key="application"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.33 } }}
                exit={{ opacity: 0, transition: { duration: 0.33 } }}
                onAnimationComplete={toggleSwitchOk}
              >
                <Application/>
              </motion.div>
            )}
          </AnimatePresence>
        
          <AnimatePresence>
            {popupAuthOpen && (
              <div>
                <motion.div 
                  className={styles.unfocusButton} 
                  onClick={toggleAuthPopup}
                  initial={{ opacity: 0, scale: 0.9, y: -100 }}
                  animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25 } }}
                  exit={{ opacity: 0, scale: 0.9, y: 100, transition: { duration: 0.25 } }}
                >
                  <div className={styles.unfocusInside} onClick={e => e.stopPropagation()}>
                    <PopupAuth returnLoginMessage={sLoginMessage}/>
                  </div>
                </motion.div>

                <motion.div
                  className={styles.infoMessage}
                  initial={{ opacity: 0, y: -100 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.25 } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  >
                  <Info message={loginMessage.message} />
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}