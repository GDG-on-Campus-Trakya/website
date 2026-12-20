const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const nodemailer = require('nodemailer');
const { NextResponse } = require('next/server');

const source = fs.readFileSync(path.join(__dirname, '../app/api/sendEmail/route.js'), 'utf8');
const handler = source.slice(source.indexOf('export async function POST')).replace('export ', '');

// Exercise the real message builder with an in-memory delivery plugin. No SMTP or Firebase calls.
function setup(status = 200) {
  const sent = [];
  let config;
  const post = vm.runInNewContext('(' + handler + ')', {
    NextResponse,
    requireAdmin: async () => status === 200 ? { user: { role: 'admin' } } : NextResponse.json({}, { status }),
    process: { env: { EMAIL_USER: 'events@example.org', EMAIL_APP_PASSWORD: 'offline' } },
    logger: { error() {} },
    nodemailer: {
      createTransport(options) {
        config = options;
        return nodemailer.createTransport({
          name: 'memory', version: '1',
          send(mail, done) {
            mail.message.build((error, bytes) => {
              if (error) return done(error);
              sent.push({ envelope: mail.message.getEnvelope(), raw: bytes.toString() });
              done(null, {});
            });
          },
        });
      },
    },
  });
  return { send: data => post({ json: async () => data }), sent, config: () => config };
}

const message = { to: ['one@example.org', 'two@example.org'], subject: 'Etkinlik', text: 'Test' };

test('an admin email in the request body never substitutes for a verified admin session', async () => {
  for (const status of [401, 403, 429]) {
    const route = setup(status);
    assert.equal((await route.send({ ...message, adminEmail: 'events@example.org' })).status, status);
    assert.equal(route.config(), undefined);
  }
});

test('invalid event mail is rejected before starting a transport', async () => {
  const route = setup();
  for (const fields of [{ to: [] }, { to: [null] }, { text: {} }, { html: {} }, { subject: 'Two\nlines' }]) {
    assert.equal((await route.send({ ...message, ...fields })).status, 400);
  }
  assert.equal(route.config(), undefined);
});

test('bulk notification uses TLS, plain message inputs and private recipient delivery', async () => {
  const route = setup();
  assert.equal((await route.send(message)).status, 200);
  const config = route.config();
  assert.equal(config.requireTLS, true);
  assert.notEqual(config.tls?.rejectUnauthorized, false);
  assert.equal(config.disableUrlAccess, true);
  assert.equal(config.disableFileAccess, true);
  assert.equal(route.sent.length, 1);
  assert.deepEqual(route.sent[0].envelope.to, message.to);
  assert.doesNotMatch(route.sent[0].raw, /one@example.org|two@example.org|^Bcc:/im);
  assert.equal((await route.send({ ...message, to: message.to[0] })).status, 200);
  assert.match(route.sent[1].raw, /^To: one@example.org/im);
});
