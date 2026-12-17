/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const out = mkdtempSync(path.join(tmpdir(), 'tmx-chatbot-'));
try {
  const root = path.resolve(__dirname, '..');
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '--outDir', out, '--module', 'commonjs', '--target', 'es2020', '--strict', '--skipLibCheck', 'src/lib/chatbot/engine.ts', 'src/lib/chatbot/tmx.ts'], { cwd: root, stdio: 'inherit' });
  const { respond } = require(path.join(out, 'engine.js'));
  const { tmxBot } = require(path.join(out, 'tmx.js'));
  const cases = [
    ['Hello', undefined, undefined, true, /Hello/],
    ['What services do you offer?', undefined, undefined, true, /TMX offers/],
    ['How much does a website cost?', undefined, 'website', true, /Website pricing/],
    ['websit pricing', undefined, 'website', true, /Website pricing/],
    ['Hi, do you build mobile apps?', undefined, 'mobile', true, /mobile app experiences/],
    ['How long will it take?', { topic: 'website', intent: 'pricing' }, 'website', true, /Website timelines/],
    ['And mobile apps?', { topic: 'website', intent: 'pricing' }, 'mobile', true, /Mobile app pricing/],
    ['UI/UX design', undefined, 'uiux', true, /wireframes/],
    ['Start a project', undefined, undefined, true, /contact form/],
    ['What is the capital of France?', undefined, undefined, false, /rephrase/],
    ['website and logo', undefined, undefined, false, /Which service/],
    ['Thanks', { topic: 'website', intent: 'pricing' }, 'website', true, /welcome/],
    ['    ', undefined, undefined, false, /enter a question/],
    ['How much does a mobile app cost?', undefined, 'mobile', true, /Mobile app pricing/],
  ];
  for (const [question, context, topic, matched, pattern] of cases) {
    const reply = respond(tmxBot, question, context);
    assert.equal(reply.context.topic, topic, question);
    assert.equal(reply.matched, matched, question);
    assert.match(reply.text, pattern, question);
    console.log('PASS:', question);
  }
  console.log(`${cases.length} tests passed.`);
} finally { rmSync(out, { recursive: true, force: true }); }
