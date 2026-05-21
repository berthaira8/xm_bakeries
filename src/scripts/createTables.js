require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function quoteIdentifier(identifier) {
  return `\`${identifier.replace(/`/g, '``')}\``;
}

async function createTables() {
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const databaseName = process.env.DB_NAME || 'xm_bakeries';

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(databaseName)}`);
    await connection.query(`USE ${quoteIdentifier(databaseName)}`);
    await connection.query(schema);
    console.log('Database and tables created successfully');
  } finally {
    await connection.end();
  }
}

createTables().catch((error) => {
  console.error('Failed to create database tables:', error.message);
  process.exit(1);
});
