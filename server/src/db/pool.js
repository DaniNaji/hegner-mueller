import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

let pool;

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
      console.log('✅ MySQL-Verbindung erfolgreich hergestellt');
    })
    .catch(err => {
      console.error('❌ KRITISCHER FEHLER: MySQL-Verbindung fehlgeschlagen!');
      console.error('   Fehler:', err.code || err.message);
      console.error('   Die Anwendung benötigt MySQL zum Funktionieren.');
      console.error('   Bitte stellen Sie sicher, dass MySQL läuft und die Konfiguration korrekt ist.');
      process.exit(1); // Beende die Anwendung, wenn MySQL nicht erreichbar ist
    });
} catch (err) {
  console.error('❌ KRITISCHER FEHLER: MySQL Pool konnte nicht erstellt werden!');
  console.error('   Fehler:', err.message);
  console.error('   Bitte überprüfen Sie die MySQL-Konfiguration in der .env Datei.');
  process.exit(1);
}

export const query = async (text, params) => {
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
    console.error('❌ MySQL Query Fehler:', err.message);
    console.error('   Query:', text);
    console.error('   Params:', params);
    throw err; // Werfe den Fehler weiter, statt auf Fallback zu wechseln
  }
};
