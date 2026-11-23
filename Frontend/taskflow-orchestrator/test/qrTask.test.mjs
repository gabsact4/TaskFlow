import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeTaskQr } from '../src/utils/qrTask.js';

test('decodes a TaskFlow JSON QR payload into a safe task draft', () => {
  const draft = decodeTaskQr('taskflow-task:{"title":" Revisar API ","description":"Checar contrato","projectId":42,"dueDate":"2026-11-25","priority":"HIGH","tags":["backend",12]}');
  assert.deepEqual(draft, {
    title: 'Revisar API', description: 'Checar contrato', projectId: '42',
    dueDate: '2026-11-25', priority: 'high', tags: ['backend'],
  });
});

test('accepts a taskflow URL and plain text while supplying safe defaults', () => {
  assert.equal(decodeTaskQr('taskflow://create-task?title=Nova%20tarefa&projectId=5').projectId, '5');
  assert.deepEqual(decodeTaskQr('Abrir chamado'), {
    title: 'Abrir chamado', description: '', projectId: null, dueDate: null, priority: 'medium', tags: [],
  });
});

test('rejects empty, missing-title and overlong QR payloads', () => {
  assert.throws(() => decodeTaskQr('  '), /vazio/);
  assert.throws(() => decodeTaskQr('{"description":"Sem título"}'), /title/);
  assert.throws(() => decodeTaskQr('x'.repeat(181)), /180 caracteres/);
});
