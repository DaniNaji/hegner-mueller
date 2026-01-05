import mysql from 'mysql2/promise';
import { env } from '../config/env.js';
import { queryFallback } from './fallback.js';

let pool;
let useFallback = false;

try {
  pool = mysql.createPool({
    host: env.mysqlHost,
    port: env.mysqlPort,
    user: env.mysqlUser,
    password: env.mysqlPassword,
    database: env.mysqlDatabase,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
  });
  
  // Test connection
  pool.getConnection()
    .then(conn => {
      conn.release();
      console.log('MySQL-Verbindung erfolgreich hergestellt');
    })
    .catch(err => {
      console.error('MySQL-Verbindungsfehler:', err.code || err.message);
      useFallback = true;
      console.warn('DB connection failed, falling back to in-memory mock DB.');
    });
} catch (err) {
  console.error('MySQL Pool Creation Error:', err);
  useFallback = true;
}

export const query = async (text, params) => {
  if (useFallback) return queryFallback(text, params);
  
  try {
    let mysqlQuery = text;
    // Convert PostgreSQL-style $1, $2, ... to MySQL-style ?, ?, ...
    if (params && params.length > 0) {
      mysqlQuery = text.replace(/\$(\d+)/g, '?');
    }

    const [rows, resultInfo] = await pool.execute(mysqlQuery, params || []);
    
    // Extract rowCount from MySQL ResultSetHeader
    let rowCount = 0;
    if (resultInfo && typeof resultInfo.affectedRows === 'number') {
      rowCount = resultInfo.affectedRows;
    } else if (Array.isArray(rows)) {
      rowCount = rows.length;
    } else if (rows) {
      rowCount = 1;
    }
    
    return {
      rows: Array.isArray(rows) ? rows : (rows ? [rows] : []),
      rowCount: rowCount
    };
  } catch (err) {
    console.error('MySQL Query Error:', err.message);
    useFallback = true;
    console.warn('DB connection failed, falling back to in-memory mock DB.');
    return queryFallback(text, params);
  }
};
