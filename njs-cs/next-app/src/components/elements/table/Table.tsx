import styles from '../../../styles/Home.module.css'

import { useEffect, useState } from 'react';
import Row from './Row';

export default function Table() {

  const [formattedDate, setFormattedDate] = useState(getLastWednesday());
  const [selectedDate, setSelectedDate] = useState(getLastWednesday());
  const [data, setData] = useState([]);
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
      const response = await fetch('/api/cs/data/byOwner', {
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
          delete row["wed_level"]
          delete row["wed_xp"]
          delete row["link"]
          delete row["friendcode_steam"]
          delete row["friendcode_cs"]
          delete row["rating"]
  
          //row["id"] = row["total_xp"] > row["xp"] ? "📦" : "🕒"
          
          //var tmp = row["id"] == "🕒" ? XP_FOR_ONE_LEVEL : 0
          row["raw_to_lvl"] = rawTo(4999, row["xp"], row["total_xp"])
          row["raw_to_case"] = rawTo(4999 + tmp, row["xp"], row["total_xp"])
          
          
          row["WCP"] = ""
          for (const [gamemode, maxXP] of GAMEMODES) {
              row["W  C  P"] += row["raw_to_case"] >= maxXP ? "✅" : "❌"
          }
  
          row["dm lvl"] = row["raw_to_lvl"] * 5
          row["dm case"] = row["raw_to_case"] * 5
        };
      }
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

  function remToPx() {
    return parseFloat(getComputedStyle(document.documentElement).fontSize)
  };

  // Handling window resize
  useEffect(() => {
    const handleResize = () => {
      // anything
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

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
    recalculate(data);
    }, [data]);

  useEffect(() => {
    updateLastWednesday();
    getNewData(formattedDate);
  }, [update]);

  const list = [["id", "nick", "time", "level", "xp"], ["link", "owner", "friendcode_cs", "friendcode_steam"], ["nick", "WCP", "dm_lvl", "dm_case", "rating"]]

  return (
    <div>
      { data[selectedDate] ? data[selectedDate].map(row => <div key={row.id}><Row rowData={row} showList={list} /></div>) : null }
    </div>
  )
}