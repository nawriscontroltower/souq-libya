// طبقة تجريد قاعدة البيانات — تدعم PostgreSQL (في الإنتاج) و SQLite (محلياً)
// لو متغير البيئة DATABASE_URL موجود → نستخدم PostgreSQL
// وإلا → نستخدم node:sqlite (مدمج في Node 22)

import pg from "pg";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const USE_PG = !!process.env.DATABASE_URL;

let pgPool = null;
let sqlite = null;

// تحويل ? إلى $1, $2, $3... لتوافق Postgres مع كود SQLite
const toPgQuery = (sql) => {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
};

// واجهة موحّدة (interface): db.query() ترجع {rows} في الحالتين
async function query(sql, params = []) {
  if (USE_PG) {
    const res = await pgPool.query(toPgQuery(sql), params);
    return { rows: res.rows, rowCount: res.rowCount };
  } else {
    // SQLite متزامن — نرجّعه بنفس الشكل
    const stmt = sqlite.prepare(sql);
    const lower = sql.trim().toLowerCase();
    if (lower.startsWith("select")) {
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    } else {
      const info = stmt.run(...params);
      return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
    }
  }
}

async function exec(sql) {
  if (USE_PG) await pgPool.query(sql);
  else sqlite.exec(sql);
}

async function init() {
  if (USE_PG) {
    pgPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === "false" ? false : { rejectUnauthorized: false },
    });
    console.log("🐘 متصل بـ PostgreSQL");
  } else {
    const dbPath = join(__dirname, "..", "data.db");
    sqlite = new DatabaseSync(dbPath);
    sqlite.exec("PRAGMA journal_mode = DELETE;");
    sqlite.exec("PRAGMA foreign_keys = ON;");
    console.log("💾 متصل بـ SQLite (محلياً): " + dbPath);
  }

  // المخطّط — صياغة متوافقة مع الاثنين (نستخدم SERIAL في PG و AUTOINCREMENT في SQLite)
  const autoId = USE_PG ? "SERIAL PRIMARY KEY" : "INTEGER PRIMARY KEY AUTOINCREMENT";
  // CURRENT_TIMESTAMP معيارية ومدعومة في PostgreSQL و SQLite معاً
  const nowFn = "CURRENT_TIMESTAMP";

  await exec(`
    CREATE TABLE IF NOT EXISTS products (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT DEFAULT '',
      price       REAL NOT NULL,
      category    TEXT NOT NULL,
      in_stock    INTEGER NOT NULL DEFAULT 1,
      min_order   INTEGER NOT NULL DEFAULT 25,
      image       TEXT DEFAULT '',
      created_at  TIMESTAMP DEFAULT ${nowFn}
    );
  `);
  await exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id          ${autoId},
      customer    TEXT NOT NULL,
      phone       TEXT NOT NULL,
      address     TEXT DEFAULT '',
      total       REAL NOT NULL,
      status      TEXT NOT NULL DEFAULT 'جديد',
      created_at  TIMESTAMP DEFAULT ${nowFn}
    );
  `);
  await exec(`
    CREATE TABLE IF NOT EXISTS order_items (
      id           ${autoId},
      order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id   TEXT NOT NULL,
      product_name TEXT NOT NULL,
      unit_price   REAL NOT NULL,
      quantity     INTEGER NOT NULL
    );
  `);
}

// helper للحصول على آخر id مُدخَل (يختلف بين PG و SQLite)
async function insertReturningId(sql, params, idColumn = "id") {
  if (USE_PG) {
    const res = await pgPool.query(toPgQuery(sql) + ` RETURNING ${idColumn}`, params);
    return res.rows[0][idColumn];
  } else {
    const stmt = sqlite.prepare(sql);
    const info = stmt.run(...params);
    return info.lastInsertRowid;
  }
}

// transactions
async function transaction(fn) {
  if (USE_PG) {
    const client = await pgPool.connect();
    try {
      await client.query("BEGIN");
      const wrappedQuery = async (sql, params = []) => {
        const res = await client.query(toPgQuery(sql), params);
        return { rows: res.rows, rowCount: res.rowCount };
      };
      const wrappedInsert = async (sql, params, idColumn = "id") => {
        const res = await client.query(toPgQuery(sql) + ` RETURNING ${idColumn}`, params);
        return res.rows[0][idColumn];
      };
      const result = await fn({ query: wrappedQuery, insertReturningId: wrappedInsert });
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } else {
    sqlite.exec("BEGIN");
    try {
      const result = await fn({ query, insertReturningId });
      sqlite.exec("COMMIT");
      return result;
    } catch (err) {
      sqlite.exec("ROLLBACK");
      throw err;
    }
  }
}

await init();

export default { query, exec, insertReturningId, transaction, USE_PG };
