// lib/db.js
import mysql from 'mysql2/promise';

// On utilise une variable globale pour éviter de créer plusieurs pools de connexion
// pendant le développement (Hot Reload de Next.js)
let pool;

if (!global._mysqlPool) {
  global._mysqlPool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '', // Vide par défaut sur XAMPP
    database: 'gestion_rh', 
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
  });
}

pool = global._mysqlPool;

export const db = pool;