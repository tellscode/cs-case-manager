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


export class InsertSet {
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

export async function executeSQL(username, password, command) {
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