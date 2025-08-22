import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbFile = path.join(process.cwd(), 'data.db');
const db = new Database(dbFile);

// bootstrap schema
const schema = fs.readFileSync(path.join(process.cwd(), 'src', 'schema.sql'), 'utf8');
db.exec(schema);

export default db;