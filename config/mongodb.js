import { MongoClient } from "mongodb"

let db = null

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017"
const dbName = process.env.MONGODB_DBNAME || "fkgram"
export const client = new MongoClient(uri)

function connect() {
    db  = client.db(dbName)
    return db
}

export function getDB() {
    if(!db) return connect()
    return db
}
