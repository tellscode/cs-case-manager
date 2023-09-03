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
            selectSets[req.body["name"]] = new t3SSet.SelectSet(req.body);
            res.json({
                message: "SelectSet created!",
            });
        }
    });
});

// Header:  token
// Body:    name
t3SSetR.post('/getData', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretKey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = []
            for (const d of req.body["data"]) {
                tmp.push(selectSets[req.body["name"]].fillSqlLine(d))
            }
            tmp = t3Utility.executeSQL(req.headers.username, req.headers.password, tmp.join(" UNION ALL "))
                .then(tmp => {
                    res.json({
                        "error": tmp[0],
                        "answer": tmp[1]
                });
            })
        }
    });
});

// \\\\\\\\\\ Classes and Functions ////////// \\

export class SelectSet {
    constructor(_body) {
        this.name = _body["name"]
        this.query = _body["query"]
        this.data = _body["data"]
        this.count = (_query.match(/~/g) || []).length
    }

    fillSqlLine(_data) {
        let tmp = this.query
        for (let i = 0; i < this.count; i++) {
            tmp = tmp.replace(`~${i}~`, _data[i-1])
        }
        return tmp
    }
}