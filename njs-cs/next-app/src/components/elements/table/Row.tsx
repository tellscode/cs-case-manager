import styles from './row.module.css'

import { useState, useEffect } from 'react';

import Cell from './Cell';

export default function Row({rowData, showList}) {
  
  const [expandPath, setExpandPath] = useState("expand");

  const srcPaths = {
    expand: "https://data.t3l.ls/media/icons/expand.svg",
    contract: "https://data.t3l.ls/media/icons/contract.svg"
  }

  // [0 - name, 1 - width in rem]
  const custom = {
    id: ["ID", 10],
    time: ["Timestamp", 35],
    uuid: ["UUID", 100],
    nick: ["Dislay Name", 35],
    link: ["Steam Profile", 50],
    friendcode_cs: ["CS Friend Code", 25],
    friendcode_steam: ["Steam Friend Code", 25],
    owner: ["Owning User UUID", 60],
    level: ["Level", 10],
    xp: ["XP", 10],
    total_xp: ["Total XP", 10],
    rating: ["Rating", 10],
    wed_level: ["Wed Level", 10],
    wed_xp: ["Wed XP", 10],
    raw_to_lvl: ["Raw to Level", 10],
    raw_to_case: ["Raw to Case", 10],
    WCP: ["WCP", 10],
    dm_lvl: ["DM Level", 10],
    dm_case: ["DM Case", 10]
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
            <Cell tag={custom[name][0]} value={rowData[name]} width={custom[name][1]}/>  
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
                    <Cell tag={custom[name][0]} value={rowData[name]} width={custom[name][1]}/>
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