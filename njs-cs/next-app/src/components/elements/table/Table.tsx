import styles from '../../../styles/Home.module.css'

import { useEffect, useState } from 'react';

import Row from './Row';

export default function Table() {

  const [formattedDate, setFormattedDate] = useState(getLastWednesday());
  const [selectedDate, setSelectedDate] = useState(getLastWednesday());
  const [data, setData] = useState([]);
  const [cleanData, setCleanData] = useState([]);
  const [rem, setRem] = useState(getRemToPx());
  const [list, setList] = useState([["id", "nick", "time", "level", "xp"], ["link", "user_uuid", "friendcode_cs", "friendcode_steam"], ["nick", "WCP", "dm_lvl", "dm_case", "rating"]]);
  const [update, setUpdate] = useState(false);

  // - - - - - Get the date of the last Wednesday - - - - -
  function getLastWednesday() {
    const now = new Date();
    const today = now.getDay(); // 0 for Sunday, 1 for Monday, ..., 6 for Saturday

    const daysUntilLastWednesday = (today + 7 - 3) % 7;

    const lastWednesday = new Date(now);
    lastWednesday.setDate(now.getDate() - daysUntilLastWednesday);
    lastWednesday.setHours(3, 30, 0);

    const formattedDate = lastWednesday.toISOString().slice(0, 19).replace("T", " ");
    
    return formattedDate;
  }

  function updateLastWednesday() {
    const formattedDate = getLastWednesday();
    setFormattedDate(formattedDate);
  }

  // - - - - - Test - - - - -
  async function getNewData(_temps) {
    try {
      const response = await fetch('/api/cs/data/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({wednesdayDates: [_temps]})
      });
      const rsp = await response.json();
      if (rsp.error == false) {
        setData(rsp.data)
      }
    } catch {
      console.log("Error: Data obtain failed.")
    }
  }

  const GAMEMODES = [["wingman", 135], ["comp", 390], ["premier", 480]]
  const BOOST_LEVELS = [[4500, 4], [7500, 2], [11200, 1], [999999, 0.175]];
  const XP_FOR_ONE_LEVEL = 5000;

  function recalculate(data) {
    try {
      for (const date in data) {
        for (const row of Object.values(data[date])) {
          let tmp1 = (row["level"] - row["wed_level"] + 40) % 40 * 5000
          let dif = row["xp"] - row["wed_xp"]
          let tmp2 = (dif + 5000) % 5000
          if (dif < 0) {
              tmp2 -= 5000
          }
          row["total_xp"] = tmp1 + tmp2
          
          row["last_time"] = "5min ago";
  
          row["drop"] = row["total_xp"] > row["xp"] ? "📦" : "🕒"
          
          var tmp = row["id"] == "🕒" ? XP_FOR_ONE_LEVEL : 0
          
          row["raw_to_lvl"] = rawTo(4999, row["xp"], row["total_xp"])
          row["raw_to_case"] = rawTo(4999 + tmp, row["xp"], row["total_xp"])
          
          for (const [gamemode, maxXP] of GAMEMODES) {
              row[gamemode] = row["raw_to_case"] >= maxXP ? "✅" : "❌"
          }
  
          row["dm_lvl"] = row["raw_to_lvl"] * 5
          row["dm_case"] = row["raw_to_case"] * 5
        };
      }
      return data
    } catch {
      console.log("Error: No data found.")
    }
  }

  function rawTo(goal, current, weekly) {
      let raw = 0;
      let distance = goal - current
      distance += distance < 0 ? XP_FOR_ONE_LEVEL : 0

      for (const [boostAvailable, boostFactor] of BOOST_LEVELS) {
          if (boostAvailable - weekly >= distance) {
              raw += Math.floor(distance / boostFactor)
              break
          } else if (boostAvailable - weekly > 0){
              let tmp = Math.ceil((boostAvailable - weekly) / boostFactor)
              distance -= tmp * boostFactor
              weekly += tmp * boostFactor
              raw += tmp
          }
      }
      return raw;
  }

  // - - - - - Test - - - - -

  // funcctions

  // function listWidthCalc(list, minus) {
  //   let total = 0
  //   for (const name of list) {
  //     total += custom[name][1]
  //   }
  //   return total
  // }

  // - - - - - Get User Info - - - - -

  function getRemToPx() {
    return parseFloat(getComputedStyle(document.documentElement).fontSize)
  };

  function getCustomList() {
    const screenWidth = Math.floor((window.innerWidth - (3 * rem)) / rem);
    let tmpList = [[]];
    let counter = 0;
    for (const [key, array] of Object.entries(cellConfig)) { 
      if (calculateWidth(tmpList[counter], cellConfig) + (tmpList[counter].length * 3) + Number(array[1]) < screenWidth) {
        tmpList[counter].push(key);
      } else {
        counter += 1;
        tmpList.push([]);
        tmpList[counter].push(key);
      }
    }
    setList(tmpList);
  }

  // Handling window resize
  useEffect(() => {
    const handleResize = () => {
      getCustomList();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  function calculateWidth(list, listConfig) {
    let width = 0
    for (const name of list) {
      width += listConfig[name][1]
    }
    return width
  }

  // - - - - - Get User Info - - - - -
  
  useEffect(() => {
    updateLastWednesday();
    const interval = setInterval(async () => {
      getNewData(formattedDate)
    }, 2000);

    return () => {
        clearInterval(interval);
    };
  });

  useEffect(() => {
    setCleanData(recalculate(data));
    }, [data]);

  useEffect(() => {
    updateLastWednesday();
    getCustomList();
    getNewData(formattedDate);
    getRemToPx();
  }, [update]);

  //const list = [["id", "nick", "time", "level", "xp"], ["link", "user_uuid", "friendcode_cs", "friendcode_steam"], ["nick", "WCP", "dm_lvl", "dm_case", "rating"]]

  ["id", "nick", "time", "level", "xp", "link", "user_uuid", "friendcode_cs", "friendcode_steam", "WCP", "dm_lvl", "dm_case", "rating"]

  // [0 - name, 1 - width in rem, 2 - priority]
  const cellConfig = {
    id: ["ID", 10, 2],
    nick: ["Dislay Name", 20, 0],
    last_time: ["Last Update", 13, 0],
    time: ["Timestamp", 32, 3],
    friendcode_cs: ["CS Friend Code", 16],
    friendcode_steam: ["Steam Friend Code", 16],
    wingman: ["Wingman", 8, 1],
    comp: ["Comp", 8, 1],
    premier: ["Premier", 8, 1],
    level: ["Level", 7, 1],
    xp: ["XP", 7, 1],
    total_xp: ["Total XP", 7, 1],
    raw_to_case: ["Raw to Case", 10, 3],
    raw_to_lvl: ["Raw to Level", 10, 3],
    dm_case: ["DM Case", 8, 2],
    dm_lvl: ["DM Level", 8, 2],
    link: ["Steam Profile", 50, 4],
    user_uuid: ["Owning User UUID", 50, 4],
    rating: ["Rating", 8, 2],
    wed_level: ["Wed Level", 10, 5],
    wed_xp: ["Wed XP", 10, 5],
    drop: ["Drop", 7, 1],
  };

  return (
    <div className={styles.centereddiv}>
      { cleanData[selectedDate] ? cleanData[selectedDate].map(row => <div key={row.id}><Row rowData={row} showList={list} cellConfig={cellConfig} /></div>) : null }
    </div>
  )
}