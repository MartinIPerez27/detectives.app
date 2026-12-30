import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boardOf, countSolutions } from './solver';
import type { Clue } from '../types';

const clue = (type: Clue['type'], refs: Clue['refs'], n?: number): Clue => ({ type, refs, n, text: '' });

test('counts every arrangement without clues and one with enough clues', () => {
  const board = boardOf(3, [[1, 2, 4], [2, 4, 1]]);
  assert.equal(countSolutions(board, [], 100), 36);
  const clues = [clue('at', [[0, 0]], 0), clue('at', [[0, 1]], 1), clue('same', [[1, 0], [0, 1]]), clue('same', [[1, 2], [0, 0]])];
  assert.equal(countSolutions(board, clues), 1);
});

test('split cells and linked cells', () => {
  // people: column 0 holds two; transport: one value covers columns 0 and 2
  const board = boardOf(3, [[1, 1, 2, 4], [5, 2]]);
  assert.equal(countSolutions(board, [], 100), 24);
  assert.equal(countSolutions(board, [clue('same', [[0, 0], [0, 1]]), clue('at', [[0, 2]], 1), clue('at', [[1, 0]], 0)]), 1);
});

test('contradiction has no solution', () => {
  assert.equal(countSolutions(boardOf(2, [[1, 2]]), [clue('at', [[0, 0]], 0), clue('at', [[0, 1]], 0)]), 0);
});
