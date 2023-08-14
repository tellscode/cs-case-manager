import express from "express"
import { json } from "express/lib/response"
import cors from "cors"
import jwt from "jsonwebtoken"

// change import to require

const app = require("express")()
const PORT = 8080

const delayInMilliseconds = 180 * 1000;
setTimeout(() => {
  console.log('Application finished after waiting 1.5 minutes.');
}, delayInMilliseconds);

app.use(express.json())
app.use(cors())

const password = "wgJBIxmE5sFlvUcOs8MT"
var count = 0

app.listen(
    PORT,
    () => console.log(`Live on https://t3l.ls/API/csgo Port: ${PORT}`)
)

app.get('/API/csgo/test', (req, res) => {
    res.json({
        message: "Welcome to the API"
    });
});

app.post('/API/csgo/token', verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            res.json({
                message: 'Post created...',
                authData
        });
    };
});
    res.json({
        message: "Post created..."
    });
});

// Token Stuff

function verifyToken(req, res, next) {
    const bearerHeader = req.headers['authorization'];
    if(typeof bearerHeader !== 'undefined') {
        const bearer = bearerHeader.split(' ')[1];
        req.token = bearer;
        next();
    } else {
        res.sendStatus(403);
    }
}

app.post('/API/csgo/login', (req, res) => {
    if (req.body["password"] === password) {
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
        res
    }
});




// provide me with a link to a guide, how i can use a token for my api
// https://www.youtube.com/watch?v=7nafaH9SddU

// Ultimate Custom Smart Home Part

// app.put("/UCSH/pStatus", (req, res) => { // RUN BY PITOP
//     clearTimeout(timeout)
//     for (let plug in req.body) {
//         localPlugs[plug] = req.body[plug]
//     }
//     timeout = setTimeout(() => {
//         localPlugs = {}
//     }, 5000);
//     res.json({
//         localRequests
//     })
//     localRequests = {}
// })

// app.put("/UCSH/pRequest", (req, res) => { // RUN BY WEBSERVER
//     for (let request in req.body) {
//         localRequests[request] = req.body[request]
//     }
//     res.json({ message: "Requests were updated." })
// })

// app.get("/UCSH/gStatus", (req, res) => { // RUN BY WEBSERVER
//     res.json({
//         localPlugs
//     })
// })

// // Reset

// app.put("/UCSH/pReset/:dict", (req, res) => { // RUN BY WEBSERVER
//     var dict; var name; var msg
    
//     if (req.body["reset"]) {
//         if (req.params.dict == "plugs") {
//             localPlugs = {}
//             name = "localPlugs"
//         }
//         else if (req.params.dict == "requests") {
//             localRequests = {}
//             name = "localRequests"
//         }
//         msg = `${name} was`
//     }
//     else {
//         msg = `was not`
//     }
//     res.json({ message: `The database ${msg} wiped` })
// })
