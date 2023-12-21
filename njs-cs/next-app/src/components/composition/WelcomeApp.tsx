import styles from '../../styles/Home.module.css' // take a look here

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Welcome from '../screen/Welcome'
import Application from '../screen/Application'

export default function WelcomeApp({ authPopup, rAuthPopup, loginMessage, rCookieMessage }) {

  const [login, setLogin] = useState(false)       // if user is logged in
  const [app, setApp] = useState(false)           // if app (or welcome screen) is open
  const [appDone, setAppDone] = useState(true);   // if animation is done

  // close the app if user logs out
  useEffect(() => {
    if (login == false) {
      setApp(false);
    }
  }, [login]);

  // close auth popup if app is opened
  useEffect(() => {
    setAppDone(false);
    rAuthPopup(false)
  }, [app]);

  // - - - - - API Util - - - - -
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

  // - - - - - auto toggle, login with token - - - - -
  useEffect(() => {
    (async () => {
      let rsp = await universalAPI('/api/auth/checkLoginToken', {})

      if (rsp.usermessage == "You are logged in!") {
        setTimeout(() => {
          setApp(true)
          setLogin(true)
        }, 2000);
      } else if (rsp.usermessage == "Access denied: Authentication not valid") {
        rCookieMessage("accepted")
      }
    })()
  }, []);

  // - - - - - auto toggle, login with authform - - - - -
  useEffect(() => {
    if (loginMessage.message == "You are logged in!") {
      setTimeout(() => {
        rAuthPopup(false)
        setApp(true)
        setLogin(true)
      }, 2000);
    }
  }, [loginMessage])
  
  // - - - - - useEffect - - - - -

  return (
    <div className={styles.container}>
        <div>
          <AnimatePresence>
            {appDone && !app && !login && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.33 } }}
                exit={{ opacity: 0, transition: { duration: 0.33 } }}
                onAnimationComplete={() => setAppDone(true)}
              >
                <Welcome authPopup={authPopup} rAuthPopup={rAuthPopup}/>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div>
          <AnimatePresence>
            {appDone && app && login && (
              <motion.div
                key="application"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.33 } }}
                exit={{ opacity: 0, transition: { duration: 0.33 } }}
                onAnimationComplete={() => setAppDone(true)}
              >
                <Application login={login} rLogin={setLogin}/>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
    </div>
  )
}