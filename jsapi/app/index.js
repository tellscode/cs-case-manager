import express from "express"
import cors from "cors"
import jwt from "jsonwebtoken"
import pg from "pg"

import * as t3ISet from "./t3_modules/InsertSet.js"
import * as t3SSet from "./t3_modules/SelectSet.js"
import * as t3Token from "./t3_modules/Token.js"

const app = express()
const PORT = 8080

app.use(express.json())
app.use(cors())

const tokenpasswd = "wgJBIxmE5sFlvUcOs8MT"
const pgValues = {
    "host": "cs_case_manager-postgres-1",
    "port": "5432",
    "db": "csgo"
}

var insertSets = {}
var selectSets = {}
var count = 0

app.listen(
    PORT,
    () => console.log(`Live on https://t3l.ls/API/csgo Port: ${PORT}`)
)

// CS:GO Send Insert Query [insertSet.js]
app.post('/API/csgo/query', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = executeSQL(req.headers.username, req.headers.password, req.body.command)
                .then(tmp => {
                    res.json({
                        "error": tmp[0],
                        "answer": tmp[1]
                });
            })
        }
    });
});


// Create an SQL InsertSet Object
app.post('/API/csgo/createInsertSet', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            controlSets[req.body["name"]] = new t3ISet.InsertSet(req.body["name"], req.body["table"], req.body["control"]);
            res.json({
                message: "InsertSet created!",
                sqlHead: controlSets[req.body["name"]].sqlHead,
                sqlLine: controlSets[req.body["name"]].sqlLine,
                sqlTail: controlSets[req.body["name"]].sqlTail
            });
        }
    });
});

// Create an SQL SelectSet Object
app.post('/API/csgo/createSelectSet', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            selectSets[req.body["name"]] = new t3SSet.SelectSet(req.body["name"], req.body["query"]);
            res.json({
                message: "SelectSet created!",
                sqlHead: selectSets[req.body["name"]].sqlHead,
                sqlLine: selectSets[req.body["name"]].sqlLine,
                sqlTail: selectSets[req.body["name"]].sqlTail
            });
        }
    });
});

// Send Data as specified in a InsertSet Object
app.post('/API/csgo/sendData', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = []
            for (const d of req.body["data"]) {
                tmp.push(controlSets[req.body["name"]].fillSqlLine(d))
            }
            tmp = tmp.join("), (")
            let tmp2 = executeSQL(req.headers.username, req.headers.password, controlSets[req.body["name"]].sqlHead + tmp + controlSets[req.body["name"]].sqlTail)
                .then(tmp2 => {
                    res.json({
                        "error": tmp2[0],
                        "answer": tmp2[1]
                });
            })
        }
    });
});

// Get a Token for a User
app.post('/API/csgo/login', (req, res) => {
    if (req.body["password"] === tokenpasswd) {
        let user = {
            id: 1 + count,
            username: req.body["username"],
            email: req.body["email"]
        }
        count += 1
        jwt.sign({user}, 'secretkey', (err, token) => {
            res.json({
                token
            });
        });
    } else {
        res.sendStatus(403);
    }
})

// Online Check
app.get('/API/csgo/online', (req, res) => {
    res.json({
        message: "The API is online!"
    });
});

// Token Check
app.post('/API/csgo/token', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            res.json({
                message: 'Post successful!',
                login: true,
                authData
            });
        }
    });
});