// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"

import * as t3Utility from "./Utility.js"
import * as t3Token from "./Token.js"

export const t3ISetR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

var insertSets = {}

// \\\\\\\\\\ API URI Parts ////////// \\

// Header:  token
// Body:    name, table, control
t3ISetR.post('/createInsertSet', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            for (const [key, value] of Object.entries(req.body)) {
                insertSets[key] = new InsertSet(value);
                res.json({
                    "message": "InsertSet created!",
                    "sqlHead": insertSets[key].sqlHead,
                    "sqlLine": insertSets[key].sqlLine,
                    "sqlTail": insertSets[key].sqlTail
                });
            }     
        }
    });
});

// Send Data as specified in a InsertSet Object
t3ISetR.post('/sendData', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = []
            for (const d of req.body["data"]) {
                try {
                    tmp.push(t3Utility.executeSQL(req.headers, insertSets[req.body["name"]].query(d)))
                }
                catch (err) {
                    tmp.push({"name": "error", "error": `no Set with name '${req.body["name"]}'`})
                }
            }
            Promise.all(tmp)
                .then(responses => {
                    res.json(Object.values(responses))
                })
        }
    });
});

// \\\\\\\\\\ Classes and Functions ////////// \\

export class InsertSet {
    // body: Data: {"table": "account", "control": [{"name": "time", "order": 1, "subquery": null}, {"name": "account_id", "order": 2, "subquery": {"select": "id", "from": "public.account", "where": "name"}}, {"name": "level", "order": 3, "subquery": null}, {"name": "xp", "order": 4, "subquery": null}]}
    // header: {'Authorization': 'Bearer eyJhbGciOiJIjt4bKS4', 'Content-Type': 'application/json'}

    constructor(_body) {
        this.table = _body["table"]
        this.control = _body["control"]
        this.sqlHead = `INSERT INTO "${this.table}" ("${this.control.map(dict => dict["name"]).join('", "')}") VALUES (`
        this.sqlLine = this.createSqlLine()
        this.sqlTail = ");"
    }

    createSqlLine() {
        let tmp = []
        for (const c of this.control) {
            if (c["subquery"] === null) {
                tmp.push(`'~${c["order"]}~'`)
            } else {
                tmp.push(`(SELECT "${c["subquery"]["select"]}" FROM "${c["subquery"]["from"]}" WHERE "${c["subquery"]["where"]}" = '~${c["order"]}~')`)
            }
        }
        return tmp.join(", ")
    }

    fillSqlLine(_data) {
        let tmp = this.sqlLine
        for (const c of this.control) {
            tmp = tmp.replace(`~${c["order"]}~`, _data[c["order"]-1])
        }
        return tmp
    }

    query(_data) {
        return this.sqlHead + this.fillSqlLine(_data) + this.sqlTail
    }
}

// \\\\\\\\\\ Execute ////////// \\

insertSets["insert_account"] = new InsertSet({
    "table": "secret\".\"login",
    "control": [{
            "name": "username",
            "order": 1,
            "subquery": null
        },{
            "name": "password", 
            "order": 2,
            "subquery": null
        }
    ]
})

insertSets["xp"] = new InsertSet({
    "table": "xp_state",
        "control": [{
                "name": "time",
                "order": 1,
                "subquery": null
            },{
                "name": "account_id", 
                "order": 2,
                "subquery": {
                    "select" : "id",
                    "from" : "account",
                    "where" : "nick"
                }
            },{
                "name": "level", 
                "order": 3,
                "subquery": null
            },{
                "name": "xp", 
                "order": 4,
                "subquery": null
            },{
                "name": "rating", 
                "order": 5,
                "subquery": null
            }
        ]
    }
)

// console.log(insertSets["xp"].sqlHead, insertSets["xp"].sqlLine, insertSets["xp"].sqlTail)