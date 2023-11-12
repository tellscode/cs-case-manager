import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

import { useState, useEffect, useRef } from 'react';

export default function Home({ returnLoginMessage }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hash, setHash] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    fullRegistration()
  }

  const preSelect = useRef(null)

  useEffect(() => {
    preSelect.current.focus();

    const script1 = document.createElement('script1') as HTMLScriptElement;
    script1.src = 'https://data.t3l.ls/node_modules/js-sha256/build/sha256.min.js';
    script1.async = true;
    document.head.appendChild(script1);

    const script2 = document.createElement('script2') as HTMLScriptElement;
    script2.src = 'https://data.t3l.ls/node_modules/js-cookie/dist/js.cookie.js';
    script2.async = true;
    document.head.appendChild(script2);

    tokenLogin()

  }, [])

  

  // FUNCTIONS

  const tb_username = document.getElementById('tb_user') as HTMLInputElement;
  const tb_email = document.getElementById('tb_email') as HTMLInputElement;
  const tb_password = document.getElementById('tb_password') as HTMLInputElement;

  async function universalAPI(url, data) {
      const response = await fetch(url, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
      });
      return response.json();
  }

  async function tokenLogin() {
    const rsp = await universalAPI('/api/auth/checkLoginToken', {
      authorization: getCookie('authorization')
    })

    if (rsp.message == "You are logged in!") {
      returnLoginMessage({message: rsp.message});
    } else {
      returnLoginMessage({message: rsp.message});
    }
  }



  
  async function fullRegistration() {

      const rsp = await universalAPI('/api/auth/generateSalt', {
          "username": tb_username.value,
          "email": tb_email.value
      })

      if (rsp.message == "Salt generated!") {
          var salt = rsp.salt;
          returnLoginMessage({message: "Salt generated, hashing your password locally..."});
      } else {
          returnLoginMessage({message: rsp.message});
      }

      setTimeout(async function() {
          var hashedAndSalted = hashPassword(tb_password.value, salt)
          console.log(hashedAndSalted)
          const rsp = await universalAPI('/api/auth/register', {
              "username": tb_username.value,
              "email": tb_email.value,
              "salt": salt,
              "hash": hashedAndSalted
          })

          if (rsp.message == "Registration successful!") {
            returnLoginMessage({message: rsp.message});
          } else {
            returnLoginMessage({message: rsp.message});
          }
      }, 0);
  }

  function hashPassword(password: string, salt: string): string {
    //@ts-ignore
    var hash = sha256.create();
    hash.update(salt + password);
    return hash.hex();
  }

  function getCookie(name: string): string | undefined {
    //@ts-ignore
    return Cookies.get(name);
  }

// RETURN

  const userText = 'Username';
  const emailText = 'eMail'
  const passwordText = 'Password';
  const buttonText = 'Join';

  return (
    <form autoComplete="off" onSubmit={handleSubmit}>
      <div className={styles.formcontainer}>
        <p className={styles.tag}>{userText}</p>
        <input id="tb_user" className={styles.input} type="text" ref={preSelect} placeholder={`Enter ${userText} here`} name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required/>
        <p className={styles.tag}>{emailText}</p>
        <input id="tb_email" className={styles.input} type="text" placeholder={`Enter ${emailText} here`} name="identifier" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <p className={styles.tag}>{passwordText}</p>
        <input id="tb_password" className={`${styles.input} ${styles.password}`} type="password" placeholder={`Enter ${passwordText} here`} name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button id="btn_register" className={styles.button} type="submit">{buttonText}</button>
      </div>
    </form>
  );
}