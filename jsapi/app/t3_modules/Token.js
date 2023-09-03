// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"

export const t3TokenR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

const tokenpasswd = "wgJBIxmE5sFlvUcOs8MT"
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

// \\\\\\\\\\ Classes and Functions ////////// \\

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