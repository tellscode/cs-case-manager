import Head from 'next/head'
import styles from '../styles/Home.module.css'

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import Welcome from '../components/screen/Welcome'
import Application from '../components/screen/Application'

import PopupAuth from '../components/popups/Auth'

import Info from '../components/popups/Info'

export default function Table() {

  const [formattedDate, setFormattedDate] = useState(getLastWednesday());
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
  async function getNewData(data) {
    const response = await fetch('https://cs.t3l.ls/API/cs/t3SSet/getDataTokenless', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    return response.json();
  }

  const GAMEMODES = [["wingman", 135], ["short_comp", 270], ["premier", 450], ["comp", 480]]
  const BOOST_LEVELS = [[4500, 4], [7500, 2], [11200, 1], [999999, 0.175]];
  const XP_FOR_ONE_LEVEL = 5000;

  function recalculate(data) {
      data.forEach((row) => {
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

          row["id"] = row["total_xp"] > row["xp"] ? "📦" : "🕒"
          
          tmp = row["id"] == "🕒" ? XP_FOR_ONE_LEVEL : 0
          row["raw_to_lvl"] = rawTo(4999, row["xp"], row["total_xp"])
          row["raw_to_case"] = rawTo(4999 + tmp, row["xp"], row["total_xp"])
          
          
          row["W SC P LC"] = ""
          for (const [gamemode, maxXP] of GAMEMODES) {
              row["W SC P LC"] += row["raw_to_case"] >= maxXP ? "✅" : "❌"
          }

          row["dm lvl"] = row["raw_to_lvl"] * 5
          row["dm case"] = row["raw_to_case"] * 5

      });
  }

  function rawTo(goal, current, weekly) {
      let raw = 0;
      let distance = goal - current
      distance += distance < 0 ? XP_FOR_ONE_LEVEL : 0
      console.log(distance)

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


  // - - - - - Get User Info - - - - -

  

  useEffect(() => {
    updateLastWednesday();

  }, [update]);

  return (
    <div className={styles.container}>
      
    </div>
  )
}