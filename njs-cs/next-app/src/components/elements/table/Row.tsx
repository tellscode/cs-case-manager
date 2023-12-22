import styles from './row.module.css'

import { useState, useEffect } from 'react';

import Cell from './Cell';

export default function Row({rowData, showList, cellConfig}) {
  
  const [expandPath, setExpandPath] = useState("expand");

  const srcPaths = {
    expand: "https://data.t3l.ls/media/icons/expand.svg",
    contract: "https://data.t3l.ls/media/icons/contract.svg"
  }

  // -- HANDLING STUFF

  const handleClick = () => {
    setExpandPath(expandPath == "expand" ? "contract" : "expand")
  }

  // -- RENDERING STUFF

  return (
    <div className={styles.oversize_container}>
      <div className={styles.bar_container} onClick={handleClick}>
        { 
          showList[0].map(name => <div key={name} className={styles.item}>
            <Cell tag={cellConfig[name][0]} value={rowData[name]} width={cellConfig[name][1]}/>  
          </div>)
        }
        <img className={styles.icon} src={srcPaths[expandPath]}></img>
      </div>
      {
        expandPath === "contract" ? (
          <>
            {showList.slice(1).map((subList, index) => (
              <div key={index} className={styles.bar_container}>
                {
                  subList.map(name => <div key={name} className={styles.item}>
                    <Cell tag={cellConfig[name][0]} value={rowData[name]} width={cellConfig[name][1]}/>
                  </div>)
                }
              </div>
            ))}
          </>
        ) : null
      }
    </div>
  );
}