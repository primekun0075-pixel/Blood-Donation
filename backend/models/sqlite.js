const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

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
        console.log('✅ Database connection test passed');
        resolve(true);
      }
    });
  });
};

// Execute query with parameters
const query = async (sql, params = []) => {
  return new Promise((resolve, reject) => {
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

// Execute single row query
const queryOne = async (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        console.error('Database query error:', err.message);
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// Execute insert/update/delete
const execute = async (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        console.error('Database execute error:', err.message);
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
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
        query: (sql, params) => query(sql, params),
        queryOne: (sql, params) => queryOne(sql, params),
        execute: (sql, params) => execute(sql, params)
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

// Initialize database with schema
const initDatabase = async () => {
  const schemaPath = path.join(__dirname, '..', 'database', 'sqlite_schema.sql');
  
  if (!fs.existsSync(schemaPath)) {
    console.log('⚠️  Schema file not found at:', schemaPath);
    console.log('ℹ️  Database will be initialized when schema is available');
    return;
  }
  
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const statements = schema.split(';').filter(s => s.trim());
  
  console.log('🔄 Initializing database with schema...');
  
  for (const statement of statements) {
    if (statement.trim()) {
      try {
        await execute(statement + ';');
      } catch (err) {
        console.error('Schema execution error:', err.message);
        // Continue with other statements
      }
    }
  }
  
  console.log('✅ Database schema initialized');
};

// Check if tables exist
const checkTablesExist = async () => {
  const tables = await query("SELECT name FROM sqlite_master WHERE type='table'");
  return tables.length > 0;
};

module.exports = {
  db,
  testConnection,
  query,
  queryOne,
  execute,
  transaction,
  initDatabase,
  checkTablesExist
};
