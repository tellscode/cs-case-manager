import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

import { useState } from 'react';

export default function Home() {
    const [username, setUsername] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState('');

    const handleLogin = () => {
        console.log("PRESSED")
    };

    const identifierText = 'Username or eMail';
    const passwordText = 'Password';
    const buttonText = 'Sign In';

    const handleSubmit = (e) => {
        e.preventDefault();
        handleLogin();
    }

    return (
        <form autoComplete="off" onSubmit={handleSubmit}>
            <div className={styles.formcontainer}>
                <p className={styles.tag}>{identifierText}</p>
                <input id="tb_identifier" className={styles.input} type="text" placeholder={`Enter ${identifierText} here`} name="identifier" value={username} onChange={(e) => setUsername(e.target.value)} required/>
                <p className={styles.tag}>{passwordText}</p>
                <input id="tb_password" className={`${styles.input} ${styles.password}`} type="password" placeholder={`Enter ${passwordText} here`} name="psw" value={password} onChange={(e) => setPassword(e.target.value)} required/>
                <button id="btn_login" className={styles.button} type="submit">{buttonText}</button>
            </div>
        </form>
    );
}