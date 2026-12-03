const test=require('node:test'); const assert=require('node:assert/strict'); const {calculateProgress,normaliseChecklist}=require('../src/services/taskService');
test('empty checklist returns zero',()=>assert.equal(calculateProgress([]),0));
test('progress is calculated as a rounded percentage',()=>assert.equal(calculateProgress([{is_completed:1},{is_completed:0},{is_completed:1}]),67));
test('checklist text becomes trimmed non-empty items',()=>assert.deepEqual(normaliseChecklist(' One \n\nTwo '),['One','Two']));
