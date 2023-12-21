import Head from 'next/head'
import styles from '../styles/Home.module.css'

import { useEffect, useState } from 'react';

import WelcomeApp from '../components/composition/WelcomeApp'
import AuthCookieInfo from '../components/composition/AuthCookieInfo';

export default function Home() {

  // - - - - - Toggle popupAuthOpen - - - - -
  const [authPopup, setAuthPopup] = useState(false)
  const [loginMessage, setLoginMessage] = useState({message: '', type: ''})
  const [cookieMessage, setCookieMessage] = useState("")

  // - - - - - Clear loginMessage when popup closes - - - - -
  useEffect(() => {
    setLoginMessage({message: '', type: ''})
  }, [authPopup]);

  useEffect(() => {
    const interval = setInterval(() => {
    }, 1000);
  }, []);


  return (
    <div className={styles.container}>
      <Head>
        <title>Tell's Project</title>
        <link rel="icon" href="https://data.t3l.ls/media/t3.ico" />
      </Head>

      <WelcomeApp
        authPopup={authPopup} rAuthPopup={setAuthPopup}
        loginMessage={loginMessage}
        rCookieMessage={setCookieMessage}
      />

      <AuthCookieInfo
        authPopup={authPopup} rAuthPopup={setAuthPopup}
        loginMessage={loginMessage} rLoginMessage={setLoginMessage}
        cookieMessage={cookieMessage} rCookieMessage={setCookieMessage}
      />  
    </div>
  )
}