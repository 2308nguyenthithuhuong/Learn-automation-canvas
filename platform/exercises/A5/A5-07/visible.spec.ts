import { expect, test } from '@playwright/test';
import { documentIds, orderRows } from '@work';

test('only the ids that are there', () => {
  expect(documentIds([{ documentId: 'D-1', status: 'Open' }, { status: 'Open' }, { documentId: null, status: 'Open' }, { documentId: 'D-2', status: 'Closed' }])).toEqual(['D-1', 'D-2']);
});

test('only real order rows', () => {
  expect(orderRows([{ id: 'SO-1', status: 'Open' }, { id: 7, status: 'Open' }, null, 'SO-2'])).toEqual([{ id: 'SO-1', status: 'Open' }]);
});
