import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenDoLinkRpg } from './rpgSala';

test('lê o código da sala nos dois formatos de link', () => {
  assert.equal(tokenDoLinkRpg('#/rpgbox/abc234'), 'ABC234');
  assert.equal(tokenDoLinkRpg('#/rpgbox?t=XYZ987&api=https://x'), 'XYZ987');
  assert.equal(tokenDoLinkRpg('#/rpgbox'), '');
  assert.equal(tokenDoLinkRpg('#/masmorra'), '');
});
