import pg from 'pg';
let pool;
export function db(){if(!process.env.DATABASE_URL){const e=Error('Database not configured');e.status=503;throw e}return pool??=new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:5000})}
