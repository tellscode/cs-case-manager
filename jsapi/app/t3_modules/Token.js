// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"
import bcrypt from 'bcrypt'

import * as t3Utility from "./Utility.js"

export const t3TokenR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

const tokenpasswd = "wgJBIxmE5sFlvUcOs8MT"

var dbHeader = {
    username: "manual",
    password: "manual13tell",
}

var count = 0

// \\\\\\\\\\ API URI Parts ////////// \\

// Get a Token for a User
t3TokenR.post('/login', (req, res) => {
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

// Token Check
t3TokenR.post('/token', verifyToken, (req, res) => {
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

// \\\\\\\\\\ Password Database ////////// \\

// Create Password
t3TokenR.post('/register', (req, res) => {
    req.body["username"]
    t3Utility.executeSQL(dbHeader, `SELECT COUNT(username) from secret.login WHERE username = '${req.body['username']}'`)
        .then(rsp => {
            if (rsp["rows"][0]["count"] == 0) {
                t3Utility.executeSQL(dbHeader, `INSERT INTO secret.login (username, password) VALUES ('${req.body['username']}', '${bcryptHashSync(req.body['password'])}')`)
                    .then(rsp => {
                    res.json({
                        message: 'Registration successful!'
                    });
                })
            } else {
                res.json({
                    message: 'Username already taken!'
                });
            }
        })       
});

// Check Password
t3TokenR.post('/signin', (req, res) => {
    req.body["username"]
    t3Utility.executeSQL(dbHeader, `SELECT password from secret.login WHERE username = '${req.body['username']}'`)
        .then(rsp => {
            if (bcryptCompare(req.body['password'], rsp["rows"][0]["password"])) {
                res.json({
                    message: 'Login successful!'
                });
            } else {
                res.json({
                    message: 'Unknown Username or Password!'
                });
            }
        })       
});

// \\\\\\\\\\ Classes and Functions ////////// \\

function bcryptHashSync(password) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    return hash;
  }

function bcryptCompare(password, hash) {
    return bcrypt.compareSync(password, hash)
}

export function verifyToken(req, res, next) {
    const bearerHeader = req.headers['authorization'];
    if(typeof bearerHeader !== 'undefined') {
        const bearer = bearerHeader.split(' ')[1];
        req.token = bearer;
        next();
    } else {
        res.sendStatus(403);
    };
}