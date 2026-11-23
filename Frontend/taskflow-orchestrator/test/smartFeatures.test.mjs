import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSentiment, googleCalendarUrl, suggestActionSteps, suggestTags } from '../src/utils/smartFeatures.js';

test('suggests relevant tags from task text', () => {
  assert.deepEqual(suggestTags('Corrigir erro na API: urgente'), ['bug', 'backend', 'urgente']);
});

test('classifies positive, negative and neutral comments', () => {
  assert.equal(analyzeSentiment('Resolvido, obrigado!').label, 'Positivo');
  assert.equal(analyzeSentiment('O erro continua e estou preocupado').label, 'Requer atenção');
  assert.equal(analyzeSentiment('A reunião será amanhã').label, 'Neutro');
});

test('builds reviewable action steps from task description', () => {
  assert.deepEqual(suggestActionSteps({ title: 'Revisão', description: 'Mapear o fluxo; revisar os testes' }), [
    'Mapear o fluxo', 'revisar os testes', 'Validar a entrega e concluir a tarefa',
  ]);
});

test('creates a Google Calendar template event with an all-day due date', () => {
  const url = new URL(googleCalendarUrl({ title: 'Entrega', dueDate: '2026-11-25', priority: 'high' }));
  assert.equal(url.hostname, 'calendar.google.com');
  assert.equal(url.searchParams.get('dates'), '20261125/20261126');
  assert.equal(url.searchParams.get('text'), 'Entrega');
});
