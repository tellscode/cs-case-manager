import Head from 'next/head'
import Image from 'next/image'
import styles from './formAuth.module.css'

// This is not valid TypeScript/React code. Please run this command in your terminal:
// npm install --save-dev @types/webpack-env


import { useState } from 'react';


export default function Home() {
    const [username, setUsername] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState('');

    const handleLogin = () => {
        fullRegistration();
    };

    const identifierText = 'Username or eMail';
    const passwordText = 'Password';
    const buttonText = 'Sign In';

    const handleSubmit = (e) => {
        e.preventDefault();
        handleLogin();
    }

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
            rsp = await universalAPI('https://cs.t3l.ls/API/cs/t3Token/register', {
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

    // RETURN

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