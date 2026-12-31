import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

test('el proyecto mantiene su referencia y configuración de cifrado', () => {
  assert.ok(existsSync('docs/CONTAPP_DOCUMENTO_MAESTRO.md'));
  assert.ok(existsSync('AGENTS.md'));
  const config = JSON.parse(readFileSync('app.json', 'utf8')).expo;
  assert.equal(config.android.package, 'com.kjmendez.contapp');
  assert.equal(config.android.allowBackup, false);
  assert.ok(config.plugins.some(p => Array.isArray(p) && p[0] === 'expo-sqlite' && p[1].useSQLCipher));
});

test('mantener fuera del repositorio los secretos y bases locales', () => {
  const ignore = readFileSync('.gitignore', 'utf8');
  assert.ok(ignore.split('\n').includes('.env'));
  assert.ok(ignore.split('\n').includes('*.db'));
});
