import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initials } from './rankUi';

test('iniciais ignoram parênteses e a palavra genérica "Equipe"', () => {
  assert.equal(initials('Equipe A (Alpha)'), 'AA');
  assert.equal(initials('Equipe B (Beta)'), 'BB');
  assert.equal(initials('Equipe Os Joins'), 'OJ');
});

test('iniciais de nomes comuns continuam iguais', () => {
  assert.equal(initials('Lucas Silva'), 'LS');
  assert.equal(initials('Ana'), 'A');
  assert.equal(initials('Equipe'), 'E');
  assert.equal(initials('  '), '?');
  assert.equal(initials('(?)'), '?');
  assert.equal(initials('Érica Ávila'), 'ÉÁ');
});
