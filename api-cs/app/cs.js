// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"

// import { t3ISetR } from "./t3_modules/InsertSet.js"
// import { t3SSetR } from "./t3_modules/SelectSet.js"
// import { t3TokenR } from "./t3_modules/Token.js"
// import { t3UtilityR } from "./t3_modules/Utility.js"

const app = express()
const PORT = 8080

app.use(express.json())
// app.use('/API/cs/t3ISet', t3ISetR)
// app.use('/API/cs/t3SSet', t3SSetR)
// app.use('/API/cs/t3Token', t3TokenR)
// app.use('/API/cs/t3Utility', t3UtilityR)

app.listen(
    PORT,
    () => console.log(`Live on https://t3l.ls/API/cs Port: ${PORT}`)
)