const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Schema file path
const SCHEMA_PATH = path.join(__dirname, '..', 'database', 'sqlite_schema.sql');

// Database file path
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'blood_donation.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
    process.exit(1);
  }
  console.log('✅ Connected to SQLite database at:', DB_PATH);
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Test database connection
const testConnection = async () => {
  return new Promise((resolve, reject) => {
    db.get('SELECT 1', (err) => {
      if (err) {
        console.error('❌ Database connection failed:', err.message);
        reject(err);
      } else {
        console.log('✅ Database connected successfully');
        resolve(true);
      }
    });
  });
};

// Execute query with error handling
const query = async (sql, params = []) => {
  return new Promise((resolve, reject) => {
    // SQLite uses ? placeholders, no conversion needed
    db.all(sql, params, (err, rows) => {
      if (err) {
        console.error('Database query error:', err.message);
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Execute transaction
const transaction = async (callback) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION');
      
      const connection = {
        query: async (sql, params) => {
          return new Promise((res, rej) => {
            db.all(sql, params, (err, rows) => {
              if (err) rej(err);
              else res(rows);
            });
          });
        },
        execute: async (sql, params) => {
          return new Promise((res, rej) => {
            db.run(sql, params, function(err) {
              if (err) rej(err);
              else res({ lastID: this.lastID, changes: this.changes });
            });
          });
        }
      };
      
      callback(connection)
        .then((result) => {
          db.run('COMMIT', (err) => {
            if (err) {
              db.run('ROLLBACK');
              reject(err);
            } else {
              resolve(result);
            }
          });
        })
        .catch((err) => {
          db.run('ROLLBACK');
          reject(err);
        });
    });
  });
};

// Initialize database with schema if tables don't exist
const initDatabase = async () => {
  // Check if tables already exist
  const tables = await query("SELECT name FROM sqlite_master WHERE type='table'");
  if (tables.length > 0) {
    console.log('✅ Database tables already exist');
    return;
  }

  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error('❌ Schema file not found at:', SCHEMA_PATH);
    throw new Error('Schema file not found');
  }

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const statements = schema.split(';').filter(s => s.trim());

  console.log('🔄 Initializing database with schema...');
  for (const statement of statements) {
    if (statement.trim()) {
      try {
        await new Promise((resolve, reject) => {
          db.run(statement + ';', (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      } catch (err) {
        console.error('Schema execution error:', err.message);
      }
    }
  }
  console.log('✅ Database schema initialized');
};

module.exports = {
  db,
  query,
  transaction,
  testConnection,
  initDatabase
};
