// \\\\\\\\\\ Import / Export ////////// \\

import * as util from "./utilFunctions.js" // IMPORTED STRAIGHT FROM t3lls

// \\\\\\\\\\ Naming Scheme ////////// \\

// execuBuildSQL Response:
// no prefix: converted value \\ rsp: raw response // rspr: rows of raw response
// the underscore is used only for duplicate functions and defines the parameters

// \\\\\\\\\\ Variables ////////// \\

var dbHeader = {
    username: "manual",
    password: "manual13tell",   // TODO: Change Password
}

const pgValues = {
    "host": "cs_case_manager-db-cs-1",
    "port": "5432",
    "db": "cs"
}

// \\\\\\\\\\ Classes and Functions ////////// \\


export async function getData(date, uuid) {
    return await util.execuBuildSQL(dbHeader, pgValues,
        `SELECT a.id, x.time, a.nick, a.link, a.friendcode_cs, a.friendcode_steam, a.user_uuid, x.level, x.xp, x.rating, wed.wed_xp, wed.wed_level
        FROM account AS a
        JOIN xp_state AS x ON a.uuid = x.account_uuid
        LEFT JOIN xp_state AS x_max ON a.uuid = x_max.account_uuid AND x.time < x_max.time
        LEFT JOIN (
            SELECT xp_state.account_uuid, xp_state.level AS wed_level, xp_state.xp AS wed_xp
            FROM xp_state
            JOIN (
                SELECT account_uuid, MAX(time) AS max_time
                FROM xp_state
                WHERE time < ?
                GROUP BY account_uuid
            ) AS max_time_per_account
            ON xp_state.account_uuid = max_time_per_account.account_uuid AND xp_state.time = max_time_per_account.max_time
        ) AS wed ON a.uuid = wed.account_uuid
        WHERE x_max.account_uuid IS NULL AND a.user_uuid = ?
        ORDER BY x.time DESC;`,
        [date, uuid])
}

// selectSets["lvl_xp_select_wNick"] = new SelectSet({
//     "query": `SELECT xp_state.* FROM xp_state JOIN account ON xp_state.account_uuid = account.id WHERE account.nick = '~1~' ORDER BY xp_state.time DESC LIMIT 1;`
// })

// selectSets["all_nicks_select"] = new SelectSet({
//     "query": `SELECT account.nick FROM account`
// })