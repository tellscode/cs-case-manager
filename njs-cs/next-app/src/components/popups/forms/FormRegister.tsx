import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

import { useState } from 'react';

export default function Home() {
  const [username, setUsername] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState('');

  const handleRegister = () => {
    console.log("PRESSED")
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleRegister();
}

  const userText = 'Username';
  const emailText = 'eMail'
  const passwordText = 'Password';
  const buttonText = 'Join';

  return (
    <form autoComplete="off">
      <div className={styles.formcontainer}>
        <p className={styles.tag}>{userText}</p>
        <input id="tb_user" className={styles.input} type="text" placeholder={`Enter ${userText} here`} name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required/>
        <p className={styles.tag}>{emailText}</p>
        <input id="tb_email" className={styles.input} type="text" placeholder={`Enter ${emailText} here`} name="identifier" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <p className={styles.tag}>{passwordText}</p>
        <input id="tb_password" className={`${styles.input} ${styles.password}`} type="password" placeholder={`Enter ${passwordText} here`} name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button id="btn_register" className={styles.button} type="submit" onClick={handleRegister}>{buttonText}</button>
      </div>
    </form>
  );
}