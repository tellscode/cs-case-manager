// \\\\\\\\\\ Import / Export ////////// \\

import express from "express"
import jwt from "jsonwebtoken"
import bcrypt from 'bcrypt'

import * as util from "./utilFunctions.js"
import * as func from "./csFunctions.js"

export const t3DataRouter = express.Router()

// \\\\\\\\\\ Naming Scheme ////////// \\

// execuBuildSQL Response:
// no prefix: converted value \\ rsp: raw response // rspr: rows of raw response
// this is only for the response of the function execuBuildSQL, later conversions are not included

// \\\\\\\\\\ LOGIN CODE ////////// \\

// Get the "wednesday" data of a user
// URL:     /api/cs/data/byOwner
// Header:  authorization
// Body:    wednesdayDate

t3DataRouter.post('/update', async (req, res) => {
    try {
        if (req.headers.auth) {
            let data = {}
            for (let date of req.body.wednesdayDates) {
                const rspData = await func.getData(date, req.headers.userdata.uuid) // get data from database
                data[date] = util.returnOrExit(req.path, rspData, {}, 1, 500, "No Data", ["rows"])
            }
            util.returnOrExit(req.path, {error: false, msg: "Data obtained"}, {data}, 0, 200, "Data obtained", [])

        } else {
            util.returnOrExit(req.path, {error: true, msg: "No Authorization"}, {}, 4, 403, "No Authorization", [])
        }
    } catch (err) {
        util.catchExit(res, req.path, err, {})
    }
})

t3DataRouter.post('/getNameList', async (req, res) => {
    try {
        if (req.headers.auth) {
            const rspData = await func.getNameList(req.headers.userdata.uuid)
            util.returnOrExit(req.path, {error: false, msg: "Data obtained"}, {rspData}, 0, 200, "Data obtained", ["rows"])
        } else {
            util.returnOrExit(req.path, {error: true, msg: "No Authorization"}, {}, 4, 403, "No Authorization", [])
        }
    } catch (err) {
        util.catchExit(res, req.path, err, {})
    }
})

t3DataRouter.post('/sendXPstate', async (req, res) => {
    try {
        if (req.headers.auth) {

        } else {
            util.returnOrExit(req.path, {error: true, msg: "No Authorization"}, {}, 4, 403, "No Authorization", [])
        }
    } catch (err) {
        util.catchExit(res, req.path, err, {})
    }
})
