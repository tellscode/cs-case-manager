// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import pg from "pg"
import jwt from "jsonwebtoken"

import * as t3Token from "./Token.js"

export const t3UtilityR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

const pgValues = {
    "host": "cs_case_manager-postgres-1",
    "port": "5432",
    "db": "csgo"
}

// \\\\\\\\\\ API URI Parts ////////// \\

// Header:  -
// Body:    -
t3UtilityR.get('/online', (req, res) => {
    res.json({
        message: "The API is online!"
    });
});

// Header:  token, username, password
// Body:    sql_command
t3UtilityR.post('/query', t3Token.verifyToken, (req, res) => {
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

// \\\\\\\\\\ Classes and Functions ////////// \\

export async function executeSQL(_header, command) {
    let tmp = {"name": "error"}
    try {
        const pool = new pg.Pool({
            user: _header["username"],
            host: pgValues["host"],
            port: pgValues["port"],
            database: pgValues["db"],
            password: _header["password"]
        })
        tmp = await pool.query(command);
    } catch (error) {
        tmp = error;
    }
    tmp["command"] = command
    return tmp;
}