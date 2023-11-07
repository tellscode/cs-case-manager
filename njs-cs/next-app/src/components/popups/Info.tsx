import styles from './info.module.css'

import { useState, useEffect } from 'react';

// Can be used to define filetypes or something like this

// interface InfoProps {
//   message: string;
// }

export default function Info({ message }) {
  return (
    <div className={styles.box}>
      <p style={{ margin: 0 }}>{message}</p>
    </div>
  );
}