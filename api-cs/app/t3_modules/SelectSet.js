// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"

import * as t3Utility from "./Utility.js"
import * as t3Token from "./Token.js"

export const t3SSetR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

var selectSets = {}

// \\\\\\\\\\ API URI Parts ////////// \\

// Header:  token
// Body:    name, query, data (bool)
t3SSetR.post('/createSelectSet', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            for (const [key, value] of Object.entries(req.body)) {
                selectSets[key] = new SelectSet(value);
                res.json({
                    "message": "InsertSet created!",
                    "sqlWQuery": selectSets[key].query, 
                });
            }     
        }
    });
});

// Header:  token (needs update)
// Body:    name  (needs update)
t3SSetR.post('/getData', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = []
            for (const d of req.body["data"]) {
                try {
                    tmp.push(t3Utility.executeSQL(req.headers, selectSets[req.body["name"]].query(d)))
                }
                catch (err) {
                    res.json({"name": "error", "error": `no Set with name '${req.body["name"]}'`})
                }
            }
            Promise.all(tmp)
                .then(responses => {
                    res.json(Object.values(responses))
                })
        }
    });
});

// Header:  token (needs update)
// Body:    name  (needs update)
t3SSetR.post('/getDataTokenless', (req, res) => {
    if (req.headers.auth) {
        let tmp = []
        let errorSent = false; // Flag variable to track if error response has been sent
        console.log(req.headers.userdata)
        for (const d of req.body.wednesdayDates) {
            try {
                tmp.push(t3Utility.executeSQL({"username": "manual", "password": "manual13tell"}, selectSets[req.headers.userdata.name].query(d)))
            }
            catch (err) {
                if (!errorSent) {
                    res.json({"name": "error", "error": `no Set with name '${req.headers.name}'`})
                    errorSent = true; // Set the flag to true after sending the error response
                }
            }
        }
        Promise.all(tmp)
            .then(responses => {
                if (!errorSent) {
                    res.json(Object.values(responses))
                }
            })
    } else {
        res.json({"name": "error", "error": `no auth`})
    }
});


// \\\\\\\\\\ Classes and Functions ////////// \\

export class SelectSet {
    constructor(_body) {
        this.sql = _body["query"]
        this.count = (this.sql.match(/~/g) || []).length / 2
    }

    fillSqlLine(_data) {
        let tmp = this.sql
        for (let i = 0; i < this.count; i++) {
            tmp = tmp.replace(`~${i+1}~`, _data[i])
        }
        return tmp
    }

    query(_data) {
        return this.fillSqlLine(_data)
    }
}

// EXECUTE:

selectSets["dashboardWed"] = new SelectSet({
    "query": `SELECT a.id, x.time, a.nick, a.link, a.friendcode_cs, a.friendcode_steam, x.level, x.xp, x.rating, wed.wed_xp, wed.wed_level
              FROM account AS a
              JOIN xp_state AS x ON a.id = x.account_id
              LEFT JOIN xp_state AS x_max ON a.id = x_max.account_id AND x.time < x_max.time
              LEFT JOIN (
                  SELECT xp_state.account_id, xp_state.level AS wed_level, xp_state.xp AS wed_xp
                  FROM xp_state
                  JOIN (
                      SELECT account_id, MAX(time) AS max_time
                      FROM xp_state
                      WHERE time < ~1~
                      GROUP BY account_id
                  ) AS max_time_per_account
                  ON xp_state.account_id = max_time_per_account.account_id AND xp_state.time = max_time_per_account.max_time
              ) AS wed ON a.id = wed.account_id
              WHERE x_max.account_id IS NULL
              ORDER BY x.time DESC;`
})

selectSets["lastWattage"] = new SelectSet({
    "query": `SELECT wattage
              FROM power.consumption
              WHERE time >= now() - interval '1 minute'
              ORDER BY time DESC
              LIMIT 1;`
})