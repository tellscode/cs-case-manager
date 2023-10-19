// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"
import bcrypt from 'bcrypt'

import * as t3Utility from "./Utility.js"

export const t3TokenR = express.Router()

// \\\\\\\\\\ Variables ////////// \\

var dbHeader = {
    username: "manual",
    password: "manual13tell",
}

const usernameRegex = /^[a-z0-9._]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sha256Regex = /\b[a-fA-F0-9]{64}\b/   // TODO: Learn regex

// \\\\\\\\\\ API URI Parts ////////// \\

// Get a Token for a User which is registered in the db
// URL: https://csgo.t3l.ls/API/csgo/t3Token/getToken
// Header: -
// Body: identifier (username or email), password

t3TokenR.post('/getToken', async (req, res) => {
    try {
        var rawUserdata = await t3Utility.execuBuildSQL(dbHeader, 'SELECT id, username, email, password from secret.login WHERE username = ? OR email = ?', [req.body["identifier"], req.body["identifier"]])
        var userdata = rawUserdata.rows[0]
        if (req.body.password == userdata.password) {
            var user = {
                id: userdata.id,
                username: userdata.username,
                email: userdata.email
            }
            jwt.sign({user}, 'secretkey', { expiresIn: '24h' }, (err, token) => {
                res.json({
                    "token": token,
                    "message": "Login successful!"
                });
            });
        } else {
            res.json({
                "message": "Unknown Username or Password!"
            });
        }
    } catch {
        console.log(`/getToken Error: ${rawUserdata}`)
        res.json({
            "message": "Unknown Username or eMail!"
        });
    }
})

// Token Check
// URL: https://csgo.t3l.ls/API/csgo/t3Token/checkToken
// Header: token
// Body: -
t3TokenR.post('/checkToken', verifyToken, (req, res) => {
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

// Get the salt for secure registration
// URL: https://csgo.t3l.ls/API/csgo/t3Token/register
// Header: -
// Body: username, email
 
t3TokenR.post('/generateSalt', async (req, res) => {
    try {
        if (!usernameRegex.test(req.body.username)) {
            res.status(400).json({ message: 'Username must only contain lowercase, numbers, underscores and dots.' });
        }
        if (!emailRegex.test(req.body.email)) {
            res.status(400).json({ message: 'eMail must be valid format.' });
        }

        var loginCounts = (await t3Utility.execuBuildSQL(dbHeader, // search name / email in login table
            `SELECT
            (SELECT COUNT(username) FROM secret.login WHERE username = ?) as username,
            (SELECT COUNT(email) FROM secret.login WHERE email = ?) as email;`,
            [req.body.username, req.body.email]))["rows"][0]
        
        if (loginCounts.username == 0 && loginCounts.email == 0) {
            var preLoginCounts = (await t3Utility.execuBuildSQL(dbHeader, // search name / email in prelogin table
                `SELECT
                (SELECT COUNT(username) FROM secret.prelogin WHERE username = ?) as username,
                (SELECT COUNT(email) FROM secret.prelogin WHERE email = ?) as email;`,
                [req.body.username, req.body.email]))["rows"][0]

            if (preLoginCounts.username == 0 && preLoginCounts.email == 0) {

                do { // generate unique salt
                    var salt = bcrypt.genSaltSync(10);
                } while ((await t3Utility.execuBuildSQL(dbHeader, `SELECT (SELECT COUNT(salt) FROM secret.login WHERE salt = ?) + (SELECT COUNT(salt) FROM secret.prelogin WHERE salt = ?) as count;`, [salt, salt]))["rows"][0]["count"] > 0)

                var insertPreLogin = (await t3Utility.execuBuildSQL(dbHeader, // insert values and salt into prelogin table
                    `INSERT INTO secret.prelogin (username, email, salt) VALUES (?, ?, ?)`,
                    [req.body.username, req.body.email, salt]))
                // console.log(insertPreLogin) // TODO: Check what happens if insert fails

                res.json({ // return salt to client
                    message: 'Salt generated!',
                    salt: salt
                });
            } else if (preLoginCounts.username > 0) { // TODO: for loop for name / email in table
                res.json({
                    message: 'Username already taken!'
                });
            } else if (preLoginCounts.email > 0) {
                res.json({
                    message: 'eMail already taken!'
                });
            }
        } else if (loginCounts.username > 0) {
            res.json({
                message: 'Username already taken!'
            });
        } else if (loginCounts.email > 0) {
            res.json({
                message: 'eMail already taken!'
            });
        }
    } catch (err) {
        console.error("/generateSalt Error:", err.message, err.stack, err.name, err)
        res.json({
            message: 'Unknown Error!'
        });
    }       
});

// Nachteil wenn jemand fuschen will kann er ein einfacheres Passwort nehmen und es wird nicht bemerkt.
// Nachteil wenn jemand einen eigenen Salt zum Hashen verwendet wird dies nicht vom Server bemerkt.

// Register an Account
// URL: https://csgo.t3l.ls/API/csgo/t3Token/register
// Header: -
// Body: username, email, password

t3TokenR.post('/register', async (req, res) => {
    if (!sha256Regex.test(req.body.password)) {
        res.status(400).json({ message: 'Password must be a SHA256 hash.' });
    }
    if (!usernameRegex.test(req.body.username)) {
        res.status(400).json({ message: 'Username must only contain lowercase, numbers, underscores and dots.' });
    }
    if (!emailRegex.test(req.body.email)) {
        res.status(400).json({ message: 'eMail must be valid format.' });
    }

    try {
        var preLoginR = (await t3Utility.execuBuildSQL(dbHeader, // search name / email in prelogin table
            `SELECT username, email, salt FROM secret.prelogin WHERE username = ? AND email = ? AND salt = ?`,
            [req.body.username, req.body.email, req.body.salt]))["rows"][0]
        console.log("Point1")

        var insertLogin = (await t3Utility.execuBuildSQL(dbHeader, // insert values and salt into login table
            `INSERT INTO secret.login (username, email, salt, password) VALUES (?, ?, ?, ?)`,
            [preLoginR.username, preLoginR.email, preLoginR.salt, bcryptHashSync(req.body.password)]))
        // console.log(insertLogin) // TODO: Check what happens if insert fails
        console.log("Point2")

        var deletePreLogin = (await t3Utility.execuBuildSQL(dbHeader, // delete values and salt from prelogin table
            `DELETE FROM secret.prelogin WHERE username = ? AND email = ? AND salt = ?`,
            [preLoginR.username, preLoginR.email, preLoginR.salt]))
        // console.log(deletePreLogin) // TODO: Check what happens if delete fails
        console.log("Point3")

        res.json({
            message: 'Registration successful!'
        })

    } catch (err) {
        console.log(`/register Error: ${err}`)
        res.json({
            message: 'Unknown Error!'
        });
    }
});

// Sign In with Account
// URL: https://csgo.t3l.ls/API/csgo/t3Token/signin
// Header: -
// Body: username, password

t3TokenR.post('/login', (req, res) => {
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

// USE THIS AS FAST AS POSSIBLE

// var connection = mysql.createConnection({
//   host     : 'localhost',
//   user     : 'me',
//   password : 'secret',
//   database : 'my_db'
// });

// connection.connect();

// let usernameOrEmail = 'userInput'; // This should be the input from the user
// let sql = 'SELECT password FROM secret.login WHERE username = ? OR email = ?';
// let inserts = [usernameOrEmail, usernameOrEmail];


// connection.query(sql, function (error, results, fields) {
//   if (error) throw error;
//   // Do something with results
// });

// connection.end();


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