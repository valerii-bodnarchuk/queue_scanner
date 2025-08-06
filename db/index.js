const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbDir = __dirname;
const dbPath = path.join(dbDir, 'scanner.db');

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS scan_results (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

function saveResult(id, status) {
    console.log(`[DB] Saving result: ${id} → ${status}`);
    const stmt = db.prepare('INSERT OR REPLACE INTO scan_results (id, status) VALUES (?, ?)'); 
    stmt.run(id, status);
}
    
function getResult(id) {
    const stmt = db.prepare('SELECT status FROM scan_results WHERE id = ?')
    const row = stmt.get(id)
    console.log('[DB] getResult:', id, '→', row?.status);
    return row?.status || 'not_found';
}

module.exports = { saveResult, getResult }