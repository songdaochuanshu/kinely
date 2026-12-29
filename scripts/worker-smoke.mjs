#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../workers/analytics/src/index.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { default: worker } = await import(moduleUrl);

const insertedEvents = [];
const visitRows = [
  {
    ts: 1_767_000_000_000,
    country: "US",
    region: "California",
    city: "San Francisco",
    path: "/library",
    referrer: "https://github.com/",
    isNew: 1,
  },
];

class MockStatement {
  constructor(query) {
    this.query = query;
    this.values = [];
  }

  bind(...values) {
    this.values = values;
    return this;
  }

  async run() {
    if (this.query.startsWith("INSERT INTO events")) insertedEvents.push(this.values);
    return { results: [], meta: { changes: 1 } };
  }

  async first() {
    if (this.query.includes("COUNT(*) AS n FROM waitlist")) return { n: 0 };
    if (this.query.includes("FROM events WHERE ts >= ?")) {
      return { visits: 0, uniqueVisitors: 0, newVisitors: 0, copies: 0, installs: 0 };
    }
    return null;
  }

  async all() {
    if (this.query.includes("ORDER BY ts DESC, id DESC LIMIT 50")) {
      return { results: visitRows, meta: { changes: 0 } };
    }
    return { results: [], meta: { changes: 0 } };
  }
}

const DB = { prepare: (query) => new MockStatement(query), batch: async () => [] };
const env = { DB, ADMIN_TOKEN: "test-admin-token", HASH_SALT: "smoke-test-salt" };

const unauthorized = await worker.fetch(
  new Request("https://kinely.test/api/admin/stats"),
  env,
);
assert.equal(unauthorized.status, 401, "stats must reject requests without a token");

const authorized = await worker.fetch(
  new Request("https://kinely.test/api/admin/stats", {
    headers: { authorization: "Bearer test-admin-token" },
  }),
  env,
);
assert.equal(authorized.status, 200);
const stats = await authorized.json();
assert.deepEqual(stats.recentVisits, [
  { ...visitRows[0], isNew: true },
]);

function trackRequest(cf) {
  const request = new Request("https://kinely.test/api/track", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "cf-connecting-ip": "203.0.113.12",
      "user-agent": "Kinely worker smoke test",
    },
    body: JSON.stringify({ type: "page_view", path: "/", isNew: true }),
  });
  if (cf !== undefined) Object.defineProperty(request, "cf", { value: cf });
  return request;
}

const missingLocation = await worker.fetch(trackRequest(undefined), env);
assert.equal(missingLocation.status, 201, "missing cf metadata must not break tracking");
assert.equal(insertedEvents[0][6], null, "missing region must be stored as NULL");
assert.equal(insertedEvents[0][7], null, "missing city must be stored as NULL");

const located = await worker.fetch(
  trackRequest({ country: "US", region: "Washington", city: "Seattle" }),
  env,
);
assert.equal(located.status, 201);
assert.equal(insertedEvents[1][5], "US");
assert.equal(insertedEvents[1][6], "Washington");
assert.equal(insertedEvents[1][7], "Seattle");
assert.match(String(insertedEvents[1][8]), /^[a-f0-9]{64}$/, "only the existing hash is written");

console.log("Worker smoke: unauthorized stats=401; recentVisits returned; missing and populated cf locations handled.");
