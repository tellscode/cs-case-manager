export class SelectSet {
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