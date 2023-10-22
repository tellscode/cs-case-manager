// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import pg from "pg"
import jwt from "jsonwebtoken"
import mysql from "mysql"

import * as t3Token from "./Token.js"

export const t3UtilityR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

const pgValues = {
    "host": "cs_case_manager-postgres-1",
    "port": "5432",
    "db": "csgo"    // TODO: Change to cs2 / cs
}

var dbHeader = {
    username: "manual",
    password: "manual13tell",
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
            let tmp = executeSQL(req.headers, req.body.command)
                .then(tmp => {
                    res.json({
                        "error": tmp[0],
                        "answer": tmp[1]
                });
            })
        }
    });
});

t3UtilityR.post('/resetIndex', t3Token.verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = {};
            let promises = [];
            for (const t of req.body["table"]) {
                const sql = `
                    ALTER SEQUENCE ${t}_idseq NO MAXVALUE MINVALUE 0;
                    SELECT setval('${t}_idseq', COALESCE((SELECT MAX(id) FROM ${t}), 0));
                `;
                promises.push(execuBuildSQL(dbHeader, sql, []));
            }
            Promise.all(promises)
                .then(results => {
                    results.forEach((result, index) => {
       
       
                        tmp[req.body["table"][index]] = result;
                    });
                    res.json(tmp);
                })
        }
    });
});

// text content 
// get by idea

// \\\\\\\\\\ Classes and Functions ////////// \\

export async function execuBuildSQL(_header, command, values) {
    if (values.length > 0) {
        command = mysql.format(command, values);
    }
    let tmp = {fullCommand: command}
    try {
        const pool = new pg.Pool({
            user: _header.username,
            host: pgValues.host,
            port: pgValues.port,
            database: pgValues.db,
            password: _header.password
        })
        tmp = await pool.query(command)
    } catch (err) {
        tmp.error = true
        tmp.errormsg = err
    } finally {
        return tmp
    }
}
