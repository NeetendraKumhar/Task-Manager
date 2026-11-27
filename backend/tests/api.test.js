// End-to-end API tests. They run against a real MongoDB database whose name
// must contain "test", because that database is deleted before and after.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

const TEST_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/taskmanager_test';

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = TEST_URI;
process.env.JWT_SECRET ||= 'test-only-secret-0123456789-abcdefghijklmnopqrstuvwxyz';

const { default: mongoose } = await import('mongoose');
const { default: jwt } = await import('jsonwebtoken');
const { default: app } = await import('../app.js');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { default: User } = await import('../models/User.js');
const { default: env } = await import('../config/env.js');

let server;
let baseUrl;

async function api(method, path, { token, body, raw } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  return { status: response.status, headers: response.headers, data: await response.json() };
}

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString();

before(async () => {
  const dbName = new URL(TEST_URI).pathname.slice(1);
  assert.match(dbName, /test/i, 'The test database name must contain "test"');
  await connectDB(TEST_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

const alice = { name: 'Alice Kumar', email: 'alice@example.com', password: 'Secret123' };
const bob = { name: 'Bob Singh', email: 'bob@example.com', password: 'Secret456' };
let aliceToken;
let bobToken;

describe('authentication', () => {
  test('registers a user and never returns the password', async () => {
    const res = await api('POST', '/auth/register', { body: alice });
    assert.equal(res.status, 201);
    assert.ok(res.data.token);
    assert.equal(res.data.user.email, alice.email);
    assert.equal(res.data.user.password, undefined);
    aliceToken = res.data.token;
    bobToken = (await api('POST', '/auth/register', { body: bob })).data.token;
  });

  test('stores a bcrypt hash, not the password', async () => {
    const stored = await User.findOne({ email: alice.email }).select('+password').lean();
    assert.notEqual(stored.password, alice.password);
    assert.match(stored.password, /^\$2[aby]\$12\$/);
  });

  test('rejects duplicate emails regardless of letter case', async () => {
    const res = await api('POST', '/auth/register', {
      body: { ...alice, email: 'ALICE@Example.com' },
    });
    assert.equal(res.status, 409);
  });

  test('validates registration input', async () => {
    const cases = [
      {},
      { ...alice, email: 'not-an-email' },
      { ...alice, email: ['x@example.com'] },
      { ...alice, email: 'n@example.com', password: 'short1' },
      { ...alice, email: 'n@example.com', password: 'onlyletters' },
      { ...alice, email: 'n@example.com', password: `a1${'x'.repeat(80)}` },
      { ...alice, email: 'n@example.com', name: { $gt: '' } },
      { ...alice, email: 'n@example.com', name: '   ' },
    ];
    for (const body of cases) {
      const res = await api('POST', '/auth/register', { body });
      assert.equal(res.status, 400, JSON.stringify(body));
    }
    assert.equal(await User.countDocuments(), 2);
  });

  test('logs in with correct credentials only', async () => {
    const ok = await api('POST', '/auth/login', {
      body: { email: 'Alice@example.com', password: alice.password },
    });
    assert.equal(ok.status, 200);

    const wrong = await api('POST', '/auth/login', {
      body: { email: alice.email, password: 'Wrong1234' },
    });
    const unknown = await api('POST', '/auth/login', {
      body: { email: 'nobody@example.com', password: 'Wrong1234' },
    });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrong.data.message, unknown.data.message);
  });

  test('blocks query-operator injection at login', async () => {
    const res = await api('POST', '/auth/login', {
      body: { email: { $ne: null }, password: { $ne: null } },
    });
    assert.equal(res.status, 400);
  });

  test('returns the current user for a valid token only', async () => {
    const ok = await api('GET', '/auth/me', { token: aliceToken });
    assert.equal(ok.data.user.name, alice.name);

    const { id } = ok.data.user;
    const expired = jwt.sign({}, env.jwtSecret, { subject: id, expiresIn: -10 });
    const forged = jwt.sign({}, 'some-other-secret', { subject: id });
    for (const token of [undefined, 'garbage', expired, forged]) {
      assert.equal((await api('GET', '/auth/me', { token })).status, 401);
    }
  });
});

describe('tasks', () => {
  const ids = {};

  test('requires authentication on every task route', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const routes = [
      ['GET', '/tasks'],
      ['POST', '/tasks'],
      ['GET', '/tasks/stats'],
      ['GET', `/tasks/${id}`],
      ['PUT', `/tasks/${id}`],
      ['PATCH', `/tasks/${id}/status`],
      ['DELETE', `/tasks/${id}`],
    ];
    for (const [method, path] of routes) {
      assert.equal((await api(method, path)).status, 401, `${method} ${path}`);
    }
  });

  test('returns empty statistics for a new user', async () => {
    const res = await api('GET', '/tasks/stats', { token: aliceToken });
    assert.deepEqual(res.data.stats, {
      total: 0,
      pending: 0,
      completed: 0,
      overdue: 0,
      completionRate: 0,
    });
  });

  test('creates tasks with defaults and ignores a supplied user id', async () => {
    const bobId = (await api('GET', '/auth/me', { token: bobToken })).data.user.id;
    const inputs = {
      overdue: { title: 'File report', deadline: daysFromNow(-2), priority: 'High' },
      soon: { title: 'Pay bills (urgent)', deadline: daysFromNow(1), priority: 'Low' },
      later: { title: 'Plan trip', deadline: daysFromNow(10), user: bobId },
      none: { title: 'Read a book' },
      done: { title: 'Old report', deadline: daysFromNow(-5), status: 'Completed' },
    };
    for (const [key, body] of Object.entries(inputs)) {
      const res = await api('POST', '/tasks', { token: aliceToken, body });
      assert.equal(res.status, 201, key);
      ids[key] = res.data.task.id;
    }

    const none = (await api('GET', `/tasks/${ids.none}`, { token: aliceToken })).data.task;
    assert.equal(none.status, 'Pending');
    assert.equal(none.priority, 'Medium');
    assert.equal(none.deadline, null);
    assert.ok(none.createdAt && none.updatedAt);
    assert.equal((await api('GET', '/tasks', { token: bobToken })).data.count, 0);
  });

  test('validates task input', async () => {
    const cases = [
      {},
      { title: '   ' },
      { title: 'x'.repeat(121) },
      { title: ['a'] },
      { title: 'ok', status: 'Done' },
      { title: 'ok', priority: 'Urgent' },
      { title: 'ok', deadline: 'tomorrow' },
      { title: 'ok', deadline: '2026-02-30' },
      { title: 'ok', description: 'x'.repeat(2001) },
    ];
    for (const body of cases) {
      const res = await api('POST', '/tasks', { token: aliceToken, body });
      assert.equal(res.status, 400, JSON.stringify(body).slice(0, 80));
    }
    assert.equal((await api('POST', '/tasks', { token: aliceToken, raw: '{bad' })).status, 400);
    assert.equal((await api('GET', '/tasks/123', { token: aliceToken })).status, 400);
  });

  const titles = async (query) => {
    const res = await api('GET', `/tasks${query}`, { token: aliceToken });
    assert.equal(res.status, 200, query);
    return res.data.tasks.map((t) => t.title);
  };

  test('filters by status, including automatic overdue detection', async () => {
    assert.equal((await titles('')).length, 5);
    assert.equal((await titles('?status=pending')).length, 4);
    assert.deepEqual(await titles('?status=completed'), ['Old report']);
    assert.deepEqual(await titles('?status=overdue'), ['File report']);
  });

  test('searches by title literally and combines filters', async () => {
    assert.deepEqual(await titles('?search=REPORT'), ['Old report', 'File report']);
    assert.deepEqual(await titles('?search=(urgent)'), ['Pay bills (urgent)']);
    assert.deepEqual(await titles('?search=.*'), []);
    assert.deepEqual(await titles('?priority=High'), ['File report']);
    assert.deepEqual(await titles('?search=report&status=pending'), ['File report']);
  });

  test('sorts by creation date and deadline, with undated tasks last', async () => {
    assert.equal((await titles('?sortBy=createdAt&order=asc'))[0], 'File report');
    assert.equal((await titles(''))[0], 'Old report');
    assert.deepEqual(await titles('?sortBy=deadline&order=asc'), [
      'Old report',
      'File report',
      'Pay bills (urgent)',
      'Plan trip',
      'Read a book',
    ]);
    assert.deepEqual(await titles('?sortBy=deadline&order=desc'), [
      'Plan trip',
      'Pay bills (urgent)',
      'File report',
      'Old report',
      'Read a book',
    ]);
    // Same filters through the deadline-sorting code path
    assert.deepEqual(await titles('?sortBy=deadline&status=overdue'), ['File report']);
    assert.deepEqual(await titles('?sortBy=deadline&search=report&priority=High'), ['File report']);
    const res = await api('GET', '/tasks?sortBy=deadline', { token: bobToken });
    assert.equal(res.data.count, 0);
  });

  test('rejects unknown query values', async () => {
    for (const query of ['?status=done', '?sortBy=title', '?order=up', '?search=a&search=b']) {
      assert.equal((await api('GET', `/tasks${query}`, { token: aliceToken })).status, 400, query);
    }
  });

  test('calculates dashboard statistics from the database', async () => {
    const res = await api('GET', '/tasks/stats', { token: aliceToken });
    assert.deepEqual(res.data.stats, {
      total: 5,
      pending: 4,
      completed: 1,
      overdue: 1,
      completionRate: 20,
    });
    assert.deepEqual(res.data.pendingByPriority, { High: 1, Medium: 2, Low: 1 });
    assert.equal(res.data.recentTasks.length, 5);
    assert.deepEqual(
      res.data.upcomingTasks.map((t) => t.title),
      ['Pay bills (urgent)', 'Plan trip']
    );
  });

  test('updates a task and can clear its deadline', async () => {
    const res = await api('PUT', `/tasks/${ids.later}`, {
      token: aliceToken,
      body: { title: '  Plan holiday ', description: 'Book tickets', deadline: null },
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.task.title, 'Plan holiday');
    assert.equal(res.data.task.description, 'Book tickets');
    assert.equal(res.data.task.deadline, null);
    assert.equal(res.data.task.priority, 'Medium');

    const empty = await api('PUT', `/tasks/${ids.later}`, {
      token: aliceToken,
      body: { title: '' },
    });
    assert.equal(empty.status, 400);
  });

  test('changes status both ways and updates overdue state', async () => {
    const path = `/tasks/${ids.overdue}/status`;
    const done = await api('PATCH', path, { token: aliceToken, body: { status: 'Completed' } });
    assert.equal(done.data.task.isOverdue, false);
    const undone = await api('PATCH', path, { token: aliceToken, body: { status: 'Pending' } });
    assert.equal(undone.data.task.isOverdue, true);
    assert.equal((await api('PATCH', path, { token: aliceToken, body: {} })).status, 400);
  });

  test("prevents access to another user's task", async () => {
    const path = `/tasks/${ids.soon}`;
    const attempts = [
      api('GET', path, { token: bobToken }),
      api('PUT', path, { token: bobToken, body: { title: 'Hacked' } }),
      api('PATCH', `${path}/status`, { token: bobToken, body: { status: 'Completed' } }),
      api('DELETE', path, { token: bobToken }),
    ];
    for (const res of await Promise.all(attempts)) assert.equal(res.status, 404);

    const untouched = (await api('GET', path, { token: aliceToken })).data.task;
    assert.equal(untouched.title, 'Pay bills (urgent)');
    assert.equal(untouched.status, 'Pending');
    assert.equal((await api('GET', '/tasks/stats', { token: bobToken })).data.stats.total, 0);
  });

  test('cannot move a task to another user', async () => {
    const bobId = (await api('GET', '/auth/me', { token: bobToken })).data.user.id;
    await api('PUT', `/tasks/${ids.soon}`, { token: aliceToken, body: { user: bobId } });
    assert.equal((await api('GET', '/tasks', { token: bobToken })).data.count, 0);
  });

  test('deletes a task', async () => {
    const path = `/tasks/${ids.none}`;
    assert.equal((await api('DELETE', path, { token: aliceToken })).status, 200);
    assert.equal((await api('GET', path, { token: aliceToken })).status, 404);
    assert.equal((await api('DELETE', path, { token: aliceToken })).status, 404);
  });
});

describe('general', () => {
  test('reports health, sets security headers and handles unknown routes', async () => {
    const health = await api('GET', '/health');
    assert.equal(health.data.database, 'connected');
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal((await api('GET', '/nope')).status, 404);
  });

  // Runs last because it uses up the failed-attempt allowance
  test('rate limits repeated failed logins', async () => {
    let status;
    for (let i = 0; i < 25 && status !== 429; i += 1) {
      status = (await api('POST', '/auth/login', { body: { email: alice.email, password: 'x' } }))
        .status;
    }
    assert.equal(status, 429);
  });
});
