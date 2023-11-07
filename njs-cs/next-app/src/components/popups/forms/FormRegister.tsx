import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

import { useState, useEffect, useRef } from 'react';

export default function Home({ returnLoginMessage }) {
  const [username, setUsername] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState('');

  const handleRegister = () => {
    console.log("PRESSED")
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleRegister();
  }

  const preSelect = useRef(null)

  useEffect(() => {
    preSelect.current.focus();
    const script1 = document.createElement('script');
    script1.src = 'https://data.t3l.ls/node_modules/js-sha256/build/sha256.min.js';
    script1.async = true;
    document.head.appendChild(script1);
  }, [])

  // FUNCTIONS

  const tb_username = document.getElementById('tb_username') as HTMLInputElement;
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

  async function fullRegistration() {

      const rsp = await universalAPI('https://cs.t3l.ls/API/cs/t3Token/generateSalt', {
          "username": tb_username.value,
          "email": tb_email.value
      })

      if (rsp.message == "Salt generated!") {
          var salt = rsp.salt;
          message.className = "greennotice";
          message.innerHTML = "Salt generated: " + salt + "<br>Now hashing password on your PC...";
      } else {
          message.className = "rednotice";
          message.innerHTML = `${rsp.message}<br>`
          return;
      }

      setTimeout(async function() {
          var hashedAndSalted = hashPassword(tb_password.value, salt)
          console.log(hashedAndSalted)
          const rsp = await universalAPI('https://cs.t3l.ls/API/cs/t3Token/register', {
              "username": tb_username.value,
              "email": tb_email.value,
              "salt": salt,
              "password": hashedAndSalted
          })

          if (rsp.message == "Registration successful!") {
              message.className = "greennotice";
              message.innerHTML = `${rsp.message}<br>Your password was converted to:<br>${hashedAndSalted.slice(0, 20)}...`;
          } else {
              message.className = "rednotice";
              message.innerHTML = `${rsp.message}<br>`;
          }
      }, 5000);
  }

  function hashPassword(password, salt) {
    var hash = sha256.create();
    hash.update(salt + password);
    return hash.hex();
  }

  function hashPassword2(password, salt) {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(salt + password);

    return window.crypto.subtle.digest('SHA-256', dataBuffer)
        .then((hashBuffer) => {
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
        return hashHex;
});
}

// RETURN

  const userText = 'Username';
  const emailText = 'eMail'
  const passwordText = 'Password';
  const buttonText = 'Join';

  return (
    <form autoComplete="off">
      <div className={styles.formcontainer}>
        <p className={styles.tag}>{userText}</p>
        <input id="tb_user" className={styles.input} type="text" ref={preSelect} placeholder={`Enter ${userText} here`} name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required/>
        <p className={styles.tag}>{emailText}</p>
        <input id="tb_email" className={styles.input} type="text" placeholder={`Enter ${emailText} here`} name="identifier" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <p className={styles.tag}>{passwordText}</p>
        <input id="tb_password" className={`${styles.input} ${styles.password}`} type="password" placeholder={`Enter ${passwordText} here`} name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button id="btn_register" className={styles.button} type="submit" onClick={handleRegister}>{buttonText}</button>
      </div>
    </form>
  );
}