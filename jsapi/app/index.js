import express from "express"
import cors from "cors"
import jwt from "jsonwebtoken"
import pg from "pg"

const app = express()
const PORT = 8080

app.use(express.json())
app.use(cors())

const tokenpasswd = "wgJBIxmE5sFlvUcOs8MT"
const pgValues = {
    "host": "cs_case_manager-postgres-1",
    "port": "5432",
    "db": "csgo"
}

var insertSets = {}
var selectSets = {}
var count = 0

app.listen(
    PORT,
    () => console.log(`Live on https://t3l.ls/API/csgo Port: ${PORT}`)
)

// Example One
// SELECT Account.ID, Account.Username, Account.Name, Account.Friendcode, XPState.Time, XPState.Level, XPState.XPState
// FROM Account
// INNER JOIN XPState ON Account.ID = XPState.AccountID
// WHERE XPState.Time = (SELECT MAX(Time) FROM XPState WHERE XPState.AccountID = Account.ID)


// Example Two
// SELECT Account.ID, Account.Username, Account.Name, Account.Friendcode, XPState.Time, XPState.Level, XPState.XPState, ItemType.Name AS ItemTypeName
// FROM Account
// INNER JOIN XPState ON Account.ID = XPState.AccountID
// INNER JOIN ItemDomain ON Account.ID = ItemDomain.AccountID
// INNER JOIN ItemType ON ItemDomain.ItemTypeID = ItemType.ID
// WHERE XPState.Time = (SELECT MAX(Time) FROM XPState WHERE XPState.AccountID = Account.ID)
// AND ItemDomain.Time = (SELECT MAX(Time) FROM ItemDomain WHERE ItemDomain.AccountID = Account.ID)

// SELECT Level, XP FROM autoedit.XPState WHERE {Account} = (SELECT Name FROM public.Account WHERE ID = {AccountID}) AND Time = (SELECT MAX(Time) FROM autoedit.XPState WHERE {Account} = (SELECT Name FROM public.Account WHERE ID = {AccountID}))

// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////
// #region INSERT Set Class & Functions

class InsertSet {
    constructor(_name, _table, _control) {
        this.name = _name
        this.table = _table
        this.control = _control
        this.sqlHead = `INSERT INTO "${_table}" ("${_control.map(dict => dict["name"]).join('", "')}") VALUES (`
        this.sqlLine = this.createSqlLine()
        this.sqlTail = ");"
    }

    createSqlLine() {
        let tmp = []
        for (const c of this.control) {
            if (c["subquery"] === null) {
                tmp.push(`'~${c["order"]}~'`)
            } else {
                tmp.push(`(SELECT "${c["subquery"]["select"]}" FROM "${c["subquery"]["from"]}" WHERE "${c["subquery"]["where"]}" = '~${c["order"]}~')`)
            }
        }
        return tmp.join(", ")
    }

    fillSqlLine(_data) {
        let tmp = this.sqlLine
        for (const c of this.control) {
            tmp = tmp.replace(`~${c["order"]}~`, _data[c["order"]-1])
        }
        return tmp
    }
}

app.post('/API/csgo/query', verifyToken, (req, res) => {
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

async function executeSQL(username, password, command) {
    let tmp = [true, "Error"]
    try {
        const pool = new pg.Pool({
            user: username,
            host: pgValues["host"],
            port: pgValues["port"],
            database: pgValues["db"],
            password: password
        });

        tmp = [false, await pool.query(command)];
    } catch (error) {
        tmp = [true, error];
    }
    return tmp;
}

// #endregion
// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////

// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////
// #region SELECT Set Class & Functions

class SelectSet {
    constructor(_name, _query) {
        this.name = _name
        this.table = _query
        this.count = (_query.match(/~/g) || []).length
    }

    createWhereLine() {
        let tmp = []
        for (const c of this.control) {
            if (c["subquery"] === null) {
                tmp.push(`'~${c["order"]}~'`)
            } else {
                tmp.push(`(SELECT "${c["subquery"]["select"]}" FROM "${c["subquery"]["from"]}" WHERE "${c["subquery"]["where"]}" = '~${c["order"]}~')`)
            }
        }
        return tmp.join(", ")
    }
}



// #endregion
// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////

// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////
// #region INSERT & SELECT Shared Assets



// #endregion
// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////

// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////
// #region Sets Functions

app.post('/API/csgo/createInsertSet', verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            controlSets[req.body["name"]] = new InsertSet(req.body["name"], req.body["table"], req.body["control"]);
            res.json({
                message: "InsertSet created!",
                sqlHead: controlSets[req.body["name"]].sqlHead,
                sqlLine: controlSets[req.body["name"]].sqlLine,
                sqlTail: controlSets[req.body["name"]].sqlTail
            });
        }
    });
});

app.post('/API/csgo/createSelectSet', verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            selectSets[req.body["name"]] = new SelectSet(req.body["name"], req.body["query"]);
            res.json({
                message: "SelectSet created!",
                sqlHead: selectSets[req.body["name"]].sqlHead,
                sqlLine: selectSets[req.body["name"]].sqlLine,
                sqlTail: selectSets[req.body["name"]].sqlTail
            });
        }
    });
});

app.post('/API/csgo/sendData', verifyToken, (req, res) => {
    jwt.verify(req.token, 'secretkey', (err, authData) => {
        if (err) {
            res.sendStatus(403);
        } else {
            let tmp = []
            for (const d of req.body["data"]) {
                tmp.push(controlSets[req.body["name"]].fillSqlLine(d))
            }
            tmp = tmp.join("), (")
            let tmp2 = executeSQL(req.headers.username, req.headers.password, controlSets[req.body["name"]].sqlHead + tmp + controlSets[req.body["name"]].sqlTail)
                .then(tmp2 => {
                    res.json({
                        "error": tmp2[0],
                        "answer": tmp2[1]
                });
            })
        }
    });
});

// #endregion
// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// ////////// //////////


// #region Database





// #endregion




// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ //////////
// #region Token Functions

function verifyToken(req, res, next) {
    const bearerHeader = req.headers['authorization'];
    if(typeof bearerHeader !== 'undefined') {
        const bearer = bearerHeader.split(' ')[1];
        req.token = bearer;
        next();
    } else {
        res.sendStatus(403);
    };
}

app.post('/API/csgo/login', (req, res) => {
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

// #endregion
// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ //////////

// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ //////////
// #region Tests

app.get('/API/csgo/online', (req, res) => {
    res.json({
        message: "The API is online!"
    });
});

app.post('/API/csgo/token', verifyToken, (req, res) => {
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

// #endregion
// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ ////////// \\\\\\\\\\ //////////