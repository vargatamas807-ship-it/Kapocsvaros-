import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateOrdinaryPlacement, validateMayorMismatchPlacement,
  validateBonusAdjacency, validateNewLocationPlacement, inspectContacts
} from '../engine/placement-rules.js';

const board = [{id:'townhall',cell:{x:0,y:0},kind:'location'}];

test('ordinary placement requires an empty cell with orthogonal contact', () => {
  assert.equal(validateOrdinaryPlacement({x:1,y:0},board).valid,true);
  assert.throws(() => validateOrdinaryPlacement({x:2,y:2},board), /él-szomszédos/);
  assert.throws(() => validateOrdinaryPlacement({x:0,y:0},board), /foglalt/);
});

test('mayor mismatch requires diagonal-only contact', () => {
  assert.equal(validateMayorMismatchPlacement({x:1,y:1},board).valid,true);
  assert.throws(() => validateMayorMismatchPlacement({x:1,y:0},board), /nem érintkezhet éllel/);
  assert.throws(() => validateMayorMismatchPlacement({x:2,y:2},board), /átlósan/);
});

test('colored-side bonus blocks orthogonal placement but not diagonal', () => {
  const withBonus = [...board,{id:'bonus',cell:{x:2,y:0},kind:'bonus',coloredSide:true}];
  assert.throws(() => validateBonusAdjacency({x:1,y:0},withBonus), /bónuszlapka mellé/);
  assert.equal(validateBonusAdjacency({x:1,y:1},withBonus).valid,true);
});

test('combined ordinary placement applies both adjacency and bonus restrictions', () => {
  const withBonus = [...board,{id:'bonus',cell:{x:2,y:0},kind:'bonus',coloredSide:true}];
  assert.throws(() => validateNewLocationPlacement({x:1,y:0},withBonus), /bónuszlapka mellé/);
  assert.equal(validateNewLocationPlacement({x:0,y:1},withBonus).valid,true);
});

test('contact inspector returns exact orthogonal and diagonal contacts', () => {
  const b = [...board,{id:'shop',cell:{x:2,y:1},kind:'location'}];
  assert.deepEqual(inspectContacts({x:1,y:0},b),{orthogonal:['townhall'],diagonal:['shop']});
});

test('unknown placement mode is rejected', () => {
  assert.throws(() => validateNewLocationPlacement({x:1,y:0},board,{mode:'guess'}), /Ismeretlen/);
});
