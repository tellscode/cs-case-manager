import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

// This is not valid TypeScript/React code. Please run this command in your terminal:
// npm install --save-dev @types/webpack-env


import { useState, useEffect, useRef } from 'react';


export default function Home() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = () => {
    fullLogin()
  }

  const identifierText = 'Username or eMail';
  const passwordText = 'Password';
  const buttonText = 'Sign In';

  const handleSubmit = (e) => {
      e.preventDefault();
      handleLogin();
  }


  // LOGIN RELATED

  const preSelect = useRef(null)

  useEffect(() => {
    preSelect.current.focus();
    const script1 = document.createElement('script');
    script1.src = 'https://data.t3l.ls/node_modules/js-sha256/build/sha256.min.js';
    script1.async = true;
    document.head.appendChild(script1);
  }, []);

  // FUNTIONCS START

  const tb_identifier = document.getElementById('tb_identifier') as HTMLInputElement;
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

  async function fullLogin() {

    const rsp = await universalAPI('https://cs.t3l.ls/api/auth/getSalt', {
      "identifier": tb_identifier.value
    })

    if (rsp.message == "Salt successfully obtained!") {
      var salt = rsp.salt
      message.className = "greennotice"
      message.innerHTML = rsp.message
    } else {
      message.className = "rednotice"
      message.innerHTML = rsp.message
      return;
    }

    setTimeout(async function(salt) {
      var hashedAndSalted = hashPassword(tb_password.value, salt)
      const rsp = await universalAPI('https://cs.t3l.ls/api/auth/getLoginToken', {
        "identifier": tb_identifier.value,
        "password": hashedAndSalted
      })

      if (rsp.message == "Token successfully obtained!") {
        document.cookie = `token=${rsp.token}; expires=${rsp.expires}; path=/;}`;
        message.className = "greennotice";
        message.innerHTML = rsp.message;
        setTimeout( function() {
          message.innerHTML = "Logged in! Redirecting..."
          window.location.href = "https://cs.t3l.ls/dashboard.html";
        }, 1500)
      } else {
        message.className = "rednotice";
        message.innerHTML = rsp.message;
      }
    }, 1500, salt);
  }

  function hashPassword(password, salt) {
    var hash = sha256.create();
    hash.update(salt + password);
    return hash.hex();
  }

  // FUNCTIONS END

  return (
    <form autoComplete="off" onSubmit={handleSubmit}>
      <script src="https://data.t3l.ls/node_modules/js-sha256/build/sha256.min.js"></script>
      <div className={styles.formcontainer}>
        <p className={styles.tag}>{identifierText}</p>
        <input id="tb_identifier" className={styles.input} type="text" ref={preSelect} placeholder={`Enter ${identifierText} here`} name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required/>
        <p className={styles.tag}>{passwordText}</p>
        <input id="tb_password" className={`${styles.input} ${styles.password}`} type="password" placeholder={`Enter ${passwordText} here`} name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button id="btn_login" className={styles.button} type="submit">{buttonText}</button>
      </div>
    </form>
  );
}