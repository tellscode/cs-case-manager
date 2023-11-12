import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'


// This is not valid TypeScript/React code. Please run this command in your terminal:
// npm install --save-dev @types/webpack-env


import { useState, useEffect, useContext, useRef } from 'react';

export default function Home({ returnLoginMessage }) {

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const identifierText = 'Username or eMail';
  const passwordText = 'Password';
  const buttonText = 'Sign In';

  const handleSubmit = (e) => {
      e.preventDefault();
      fullLogin()
  }


  // LOGIN RELATED

  const preSelect = useRef(null)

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
    
    console.log(document.cookie)

    //console.log(hashPassword('test', 'test'))
    tokenLogin()

    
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

    const rsp = await universalAPI('/api/auth/getSalt', {
      "identifier": tb_identifier.value
    })

    if (rsp.message == "LOG SUCCESS | Code: 200 | Path: /getSalt") {
      var salt = rsp.salt
      returnLoginMessage({message: rsp.usermessage});
    } else {
      returnLoginMessage({message: rsp.usermessage});
    }

    setTimeout(async function(salt) {
      var hashedAndSalted = hashPassword(tb_password.value, salt)
      const rsp = await universalAPI('/api/auth/getLoginToken', {
        "identifier": tb_identifier.value,
        "hash": hashedAndSalted
      })

      if (rsp.message == "Token successfully obtained!") {
        document.cookie = `token=${rsp.token}; expires=${rsp.expires}; path=/;}`;
        returnLoginMessage(rsp.message);
        setTimeout( function() {
          returnLoginMessage({message: "Logged in! Redirecting..."})
          // window.location.href = "https://cs.t3l.ls/dashboard.html";
        }, 0)
      } else {
        returnLoginMessage({message: rsp.usermessage});
      }
    }, 0, salt);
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

  return (
    <form autoComplete="off" onSubmit={handleSubmit}>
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