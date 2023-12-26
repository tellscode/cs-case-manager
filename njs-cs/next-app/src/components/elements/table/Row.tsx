import styles from './row.module.css'

import { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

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
    <div className={styles.oversize_container} onClick={handleClick}>
      <div className={styles.bar_container_background}>
        { 
          showList[0].map(name => <div key={name} className={styles.item}>
            <Cell tag={cellConfig[name][0]} value={rowData[name]} width={cellConfig[name][1]}/>  
          </div>)
        }
        <img className={styles.icon} src={srcPaths[expandPath]}></img>
      </div>
      <AnimatePresence>
        {expandPath === "contract" ? (
          <>
            {showList.slice(1).map((subList, index) => (
              <motion.div key={index} className={styles.bar_container}
                initial={{ height: 0 , opacity: 0, y: -100}}
                animate={{ height: "auto", opacity: 1 , y: 0}}
                exit={{ height: 0, opacity: 0 , y: -100}}
                transition={{ duration: 0.25 }}
              >
                {
                  subList.map(name => <div key={name} className={styles.item}>
                      
                    <Cell tag={cellConfig[name][0]} value={rowData[name]} width={cellConfig[name][1]}/>

                  </div>)
                }
              </motion.div>
            ))}
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}