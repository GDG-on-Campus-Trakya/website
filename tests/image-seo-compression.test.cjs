const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function loadModule(relPath, mocks = {}) {
  const fullPath = path.join(ROOT, relPath);
  let src = fs.readFileSync(fullPath, 'utf8');
  const exportedFns = [];
  src = src
    .replace(/import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/g, (_, names, spec) => {
      const destructured = names.replace(/\s+as\s+/g, ': ');
      return `const {${destructured}} = __require(${JSON.stringify(spec)});`;
    })
    .replace(/export\s+const\s+(\w+)\s*=/g, 'const $1 = exports.$1 =')
    .replace(/export\s+function\s+(\w+)/g, (_, name) => {
      exportedFns.push(name);
      return `function ${name}`;
    });
  src += '\n' + exportedFns.map((n) => `exports.${n} = ${n};`).join('\n');

  const exportsObj = {};
  const ctx = {
    exports: exportsObj,
    process,
    URL,
    Date,
    Math,
    Set,
    Object,
    String,
    Number,
    Boolean,
    encodeURIComponent,
    decodeURIComponent,
    __require: (spec) => {
      if (mocks[spec]) return mocks[spec];
      throw new Error(`Unexpected import ${spec}`);
    },
  };
  vm.runInNewContext(src, ctx);
  return exportsObj;
}

test('lib/images SSRF allowlist only accepts HTTPS URLs on known hosts and own Firebase bucket', () => {
  const prevBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const prevProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = 'gdg-backend.firebasestorage.app';
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'gdg-backend';
  try {
    const images = loadModule('lib/images.js');
    assert.equal(
      images.isAllowlistedRemoteImage('https://firebasestorage.googleapis.com/v0/b/gdg-backend.firebasestorage.app/o/a.webp'),
      true
    );
    assert.equal(
      images.isAllowlistedRemoteImage('https://firebasestorage.googleapis.com/v0/b/other-project.appspot.com/o/a.webp'),
      false
    );
    assert.equal(
      images.isAllowlistedRemoteImage('https://storage.googleapis.com/other-bucket/x.png'),
      false
    );
    assert.equal(images.isAllowlistedRemoteImage('https://i.ibb.co/abc/poster.png'), true);
    assert.equal(images.isAllowlistedRemoteImage('http://i.ibb.co/abc/poster.png'), false);
    assert.equal(images.isAllowlistedRemoteImage('https://evil.example.com/a.jpg'), false);
    assert.equal(images.isAllowlistedRemoteImage('http://127.0.0.1:8080/secret'), false);
    assert.equal(images.canOptimizeImage('/organizer.webp'), true);
    assert.equal(images.canOptimizeImage('//evil.example.com/x.png'), false);
  } finally {
    if (prevBucket === undefined) delete process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    else process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = prevBucket;
    if (prevProject === undefined) delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    else process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = prevProject;
  }
});

test('lib/seo wraps allowlisted external images through /og/image compressed JPEG endpoint', () => {
  const images = loadModule('lib/images.js');
  const seo = loadModule('lib/seo.js', {
    '@/i18n/locales': { defaultLocale: 'tr', locales: ['tr', 'en'] },
    '@/lib/images': images,
  });

  const external = 'https://firebasestorage.googleapis.com/v0/b/gdg/o/poster.png?alt=media';
  const meta = seo.buildMetadata({
    locale: 'tr',
    path: '/events/123',
    title: 'DevFest',
    description: 'Event description',
    image: external,
  });

  assert.equal(
    meta.openGraph.images[0].url,
    `/og/image?url=${encodeURIComponent(external)}`
  );
  assert.equal(meta.openGraph.images[0].width, 1200);
  assert.equal(meta.openGraph.images[0].height, 630);
  assert.equal(meta.openGraph.images[0].type, 'image/jpeg');
  assert.equal(meta.twitter.images[0], `/og/image?url=${encodeURIComponent(external)}`);

  // Non-allowlisted host is left intact (no SSRF proxying)
  const untrusted = 'https://unknown-host.example/a.jpg';
  assert.equal(seo.buildSeoThumbnailUrl(untrusted), untrusted);
});

test('utils/imageUtils presets and filename extension match compressed MIME', () => {
  const imageUtils = loadModule('utils/imageUtils.js');
  assert.equal(imageUtils.resolveCompressionOptions('avatar').maxSizeKB, 80);
  assert.equal(imageUtils.resolveCompressionOptions('poster').maxWidth, 1600);
  assert.equal(imageUtils.resolveCompressionOptions(100, 0.7).maxSizeKB, 100);
  assert.equal(imageUtils.extensionForMime('image/webp', 'photo.png'), 'webp');
  assert.equal(imageUtils.extensionForMime('image/jpeg', 'photo.png'), 'jpg');
  assert.match(imageUtils.generateFileName('photo.png', 'ev_', 'image/webp'), /^ev_\d+_[a-z0-9]+\.webp$/);
});

test('public/ raster assets match their declared extension and stay under size budget', () => {
  const pubDir = path.join(ROOT, 'public');
  const entries = fs.readdirSync(pubDir);
  for (const name of entries) {
    if (!name.endsWith('.webp')) continue;
    const buf = fs.readFileSync(path.join(pubDir, name));
    assert.equal(
      buf.subarray(0, 4).toString('ascii'),
      'RIFF',
      `public/${name} must be real RIFF/WEBP, not a misnamed file`
    );
    assert.equal(
      buf.subarray(8, 12).toString('ascii'),
      'WEBP',
      `public/${name} must have WEBP header`
    );
    assert.ok(
      buf.length <= 250 * 1024,
      `public/${name} is ${(buf.length / 1024).toFixed(1)}KB, exceeding 250KB budget`
    );
  }
});
