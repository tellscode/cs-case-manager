import Head from 'next/head'
import Image from 'next/image'
import styles from './auth.module.css'

import { useState } from 'react';

import LoginForm from './forms/FormLogin.tsx';
import RegisterForm from './forms/FormRegister.tsx';

export default function Home() {
  const [username, setUsername] = useState(''); 
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState(''); 
  const [message, setMessage] = useState('');
  const [form, setForm] = useState('login');

  const toggleForm = () => {
    setForm(form === 'login' ? 'register' : 'login');
  };

  return (
    <div className={styles.combined}>
      {{login: <LoginForm/>, register: <RegisterForm/>}[form]}
      <p className={styles.tag}>
        or <a className={styles.a} onClick={toggleForm}>{{login: 'sign up', register: 'sign in'}[form]}</a>
        {{login: ' for a new account', register: ' with an existing account'}[form]}
      </p>
    </div>
  );
}