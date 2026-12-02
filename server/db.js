import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

const dbPath = fileURLToPath(new URL('./database.db', import.meta.url));
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    user_type     TEXT NOT NULL CHECK (user_type IN ('employee', 'admin'))
  );

  CREATE TABLE IF NOT EXISTS urls (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL,
    original_url  TEXT NOT NULL,
    short_key     TEXT NOT NULL UNIQUE,
    short_url     TEXT,
    visits       INTEGER NOT NULL DEFAULT 0,
    last_visit    TEXT,
    description   TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// migration: add short_url to databases created before this column existed
const hasShortUrl = db.prepare('PRAGMA table_info(urls)').all().some((c) => c.name === 'short_url');
if (!hasShortUrl) {
  db.exec('ALTER TABLE urls ADD COLUMN short_url TEXT');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_urls_short_url ON urls(short_url)');

export default db;