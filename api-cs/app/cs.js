// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"

import { t3DataRouter } from "./t3_modules/dataRoutes.js"

const app = express()
app.use(express.json())

// Convert string to boolean and parse json
app.use((req, res, next) => {
    req.headers.auth = { 'true': true, 'false': false }[req.headers.auth]
    req.headers.userdata = JSON.parse(req.headers.userdata || '{}')
    req.headers.devicedata = JSON.parse(req.headers.devicedata || '{}')
    next()
})

app.use('/data', t3DataRouter)

app.listen(8080, () => console.log(`Live on /api/cs`))