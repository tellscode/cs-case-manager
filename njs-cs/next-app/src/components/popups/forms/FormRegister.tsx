import styles from './formAuth.module.css'

// import Cookies from 'js-cookie'

import { useState, useEffect, useRef } from 'react';

export default function FormRegister({rLoginMessage, switchObject}) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const tb_username = document.getElementById('tb_user') as HTMLInputElement;
  const tb_email = document.getElementById('tb_email') as HTMLInputElement;
  const tb_password = document.getElementById('tb_password') as HTMLInputElement;
    
  const userText = 'Username';
  const emailText = 'eMail'
  const passwordText = 'Password';
  const buttonText = 'Sign Up';

  const handleSubmit = (e) => {
    e.preventDefault();
    fullRegistration()
  }

  // Preselect username input field
  const preSelect = useRef(null)

  useEffect(() => {
    preSelect.current.focus();

    // Load js-sha256 from node_modules
    const script1 = document.createElement('script') as HTMLScriptElement;
    script1.src = 'https://data.ihk-abschlussprojekt.de/node_modules/js-sha256/build/sha256.min.js';
    script1.async = true;
    document.head.appendChild(script1);

    if (typeof window !== 'undefined') {
      tokenLogin()
    }
  }, [])

  // UTILITY FUNCTIONS //

  // Universal API function for POST requests (TODO: provide as utility function in separate file)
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

  // Hashing password with salt using js-sha256 (TODO: provide as utility function in separate file)
  function hashPassword(password: string, salt: string): string {
    //@ts-ignore
    var hash = sha256.create();
    hash.update(salt + password);
    return hash.hex();
  }

  // COMPONENT FUNCTIONS //

  // Try to login with token first
  async function tokenLogin() {
    const rsp = await universalAPI('/api/auth/checkLoginToken', {})
    rLoginMessage({message: rsp.usermessage});
  }

  async function fullRegistration() {

      let salt = null

      // Step 1: Generate salt
      const rsp = await universalAPI('/api/auth/generateSalt', {
          "username": tb_username.value,
          "email": tb_email.value
      })

      console.log(rsp)
      // use code 200 as success message
      if (rsp.usermessage == "Salt generated!") {
          salt = rsp.salt;
          console.log("salt was used")
          rLoginMessage({message: "Salt generated, hashing your password locally..."});
      } else {
        rLoginMessage({message: rsp.message});
      }

      //only execute register if salt was successfully generated

      // Step 2: Reigster user with salt and hashed password
      setTimeout(async function() {
          var hashedAndSalted = hashPassword(tb_password.value, salt)
          console.log(tb_password.value + salt)
          console.log(hashedAndSalted)
          const rsp = await universalAPI('/api/auth/register', {
              "username": tb_username.value,
              "email": tb_email.value,
              "salt": salt,
              "hash": hashedAndSalted
          })

          rLoginMessage({message: rsp.message});
      }, 0);
  }

// RETURN

  return (
    <form autoComplete="off" onSubmit={handleSubmit}>
      <div className={styles.formcontainer}>
      <div className={styles.tagline}>
          <p className={styles.tag}>{userText}</p>
          <p className={styles.switch}>{switchObject.tag[0]}<a className={styles.a_tag} onClick={switchObject.toggle}>{switchObject.tag[1]}</a>{switchObject.tag[2]}</p>
        </div>
        <input
          id="tb_user" className={styles.input} type="text" ref={preSelect}
          name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required
        />
        <p className={styles.tag}>{emailText}</p>
        <input
          id="tb_email" className={styles.input} type="text" name="identifier"
          value={email} onChange={(e) => setEmail(e.target.value)} required
        />
        <p className={styles.tag}>{passwordText}</p>
        <input
          id="tb_password" className={`${styles.input} ${styles.password}`} type="password"
          name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required
        />
        <button id="btn_register" className={styles.button} type="submit">{buttonText}</button>
      </div>
    </form>
  );
}