import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith('@/') ? new URL(`../../src/${specifier.slice(2)}`, import.meta.url).href : specifier, context);
  },
});

const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE usageHistory (timestamp TEXT, promptTokens INTEGER,
  completionTokens INTEGER, cost REAL, connectionId TEXT, model TEXT, provider TEXT)`);
const insert = db.prepare('INSERT INTO usageHistory VALUES (?, ?, ?, ?, ?, ?, ?)');
const now = new Date();
const yesterday = new Date(now);
yesterday.setDate(now.getDate() - 1);
insert.run(now.toISOString(), 100, 20, 0.125, 'a', 'model.1', 'provider');
insert.run(now.toISOString(), 50, 10, 0.25, 'a', 'model.1', 'provider');
insert.run(now.toISOString(), 80, 20, null, 'a', 'model.2', 'provider');
insert.run(yesterday.toISOString(), 30, 10, 1, 'a', 'model.1', 'provider');
insert.run(now.toISOString(), 40, 10, 2, 'b', 'model.1', 'provider');
globalThis._dbAdapter = { instance: { all: (sql, params) => db.prepare(sql).all(...params) } };

const { getChartData } = await import('../../src/lib/db/repos/usageRepo.js');
const { groups: { a, b } } = await getChartData('7d', 'accountModel');
const model = 'model.1 (provider)';
assert.deepEqual(a.data.map((day) => day.label), a.costData.map((day) => day.label));
assert.equal(a.data.length, 7);
assert.equal(a.data.at(-1)[model], 180);
assert.equal(a.costData.at(-1)[model], 0.375);
assert.equal(a.costData.at(-1)['model.2 (provider)'], 0);
assert.equal(a.costData.at(-2)[model], 1);
assert.equal(b.costData.at(-1)[model], 2);
db.close();
