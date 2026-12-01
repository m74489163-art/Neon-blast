import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VOICE_PERSONAS,
  getPersonaById,
  getVoiceCueText,
} from './voice';

test('getVoiceCueText returns concise game callouts for each event', () => {
  assert.equal(getVoiceCueText('start'), 'Ready! Neon Blast!');
  assert.equal(getVoiceCueText('clear'), 'Nice clear!');
  assert.equal(getVoiceCueText('combo', 2), 'Combo times two!');
  assert.equal(getVoiceCueText('combo', 3), 'Triple combo!');
  assert.equal(getVoiceCueText('combo', 5), 'Mega combo times 5!');
  assert.equal(getVoiceCueText('new_best'), 'New best score!');
  assert.equal(getVoiceCueText('game_over'), 'Game over! Good run!');
});

test('getPersonaById resolves valid voices and falls back safely', () => {
  assert.equal(VOICE_PERSONAS.length, 5);
  assert.equal(getPersonaById('Fenrir').label, 'Deep');
  assert.equal(getPersonaById('Puck').id, 'Puck');
});
