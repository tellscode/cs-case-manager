import styles from '../../styles/Home.module.css' // take a look here

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Welcome from '../screen/Welcome'
import Application from '../screen/Application'

export default function WelcomeApp({ authPopup, rAuthPopup, loginMessage, rCookieMessage }) {

  // const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const buildupPath = "https://data.t3l.ls/media/LogoMove2s.mp4"
  const dropPath = "https://data.t3l.ls/media/t3llsdrop2s.mp4"

  const [login, setLogin] = useState(false)       // if user is logged in
  const [app, setApp] = useState(false)           // if app (or welcome screen) is open
  const [appDone, setAppDone] = useState(true);   // if animation is done
  const [vidPath, setVidPath] = useState(buildupPath);     // path to video

  // close the app if user logs out
  useEffect(() => {
    if (login == false) {
      setApp(false);
      setVidPath(buildupPath);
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

  // - - - - - auto toggle, login with TOKEN - - - - -
  useEffect(() => {
    (async () => {
      let rsp = await universalAPI('/api/auth/checkLoginToken', {})
      if (rsp.usermessage == "You are logged in!") {
        setTimeout(() => {
          setVidPath(dropPath)
        }, 2000);
        setTimeout(() => {
          setApp(true)
          setLogin(true)
        }, 4000);
      } else if (rsp.usermessage == "Access denied: Authentication not valid") {
        rCookieMessage("accepted")
      }
    })()
  }, []);

  // - - - - - auto toggle, login with AUTHFORM - - - - -
  useEffect(() => {
    if (loginMessage.message == "You are logged in!") {
      setTimeout(() => {
        rAuthPopup(false)
        setVidPath(dropPath)
      }, 2000);
      setTimeout(() => {
        setApp(true)
        setLogin(true)
      }, 4000);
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
                <Welcome authPopup={authPopup} rAuthPopup={rAuthPopup} vidPath={vidPath} key={vidPath}/>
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