'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { PassThrough, Writable } = require('node:stream');
const { runAccountingApp } = require('./index');

async function runSession(...responses) {
  const input = new PassThrough();
  const output = new Writable({
    write(chunk, encoding, callback) {
      output.text += chunk.toString();
      callback();
    },
  });
  output.text = '';
  input.end(`${responses.join('\n')}\n`);

  await runAccountingApp({ input, output });
  return output.text;
}

function assertOutputContains(output, expected) {
  assert.ok(output.includes(expected), `Expected output to contain: ${expected}`);
}

test('TC-001: displays the application menu at startup', async () => {
  const output = await runSession('4');

  for (const menuText of [
    'Account Management System',
    '1. View Balance',
    '2. Credit Account',
    '3. Debit Account',
    '4. Exit',
    'Enter your choice (1-4):',
  ]) {
    assertOutputContains(output, menuText);
  }
});

test('TC-002: displays the initial balance and does not change it when viewed', async () => {
  const output = await runSession('1', '1', '4');

  assert.equal((output.match(/Current balance: 001000\.00/g) || []).length, 2);
});

test('TC-003: displays the updated balance after a credit', async () => {
  const output = await runSession('2', '150.25', '1', '4');

  assertOutputContains(output, 'Amount credited. New balance: 001150.25');
  assertOutputContains(output, 'Current balance: 001150.25');
});

test('TC-004: credits the account and displays the new balance', async () => {
  const output = await runSession('2', '150.25', '4');

  assertOutputContains(output, 'Amount credited. New balance: 001150.25');
});

test('TC-005: accepts a zero credit without changing the balance', async () => {
  const output = await runSession('2', '0', '1', '4');

  assertOutputContains(output, 'Amount credited. New balance: 001000.00');
  assertOutputContains(output, 'Current balance: 001000.00');
});

test('TC-006: debits an amount covered by the balance', async () => {
  const output = await runSession('3', '250.50', '4');

  assertOutputContains(output, 'Amount debited. New balance: 000749.50');
});

test('TC-007: allows a debit equal to the full balance', async () => {
  const output = await runSession('3', '1000.00', '1', '4');

  assertOutputContains(output, 'Amount debited. New balance: 000000.00');
  assertOutputContains(output, 'Current balance: 000000.00');
});

test('TC-008: rejects a debit greater than the balance without changing it', async () => {
  const output = await runSession('3', '1000.01', '1', '4');

  assertOutputContains(output, 'Insufficient funds for this debit.');
  assertOutputContains(output, 'Current balance: 001000.00');
});

test('TC-009: prevents the balance from becoming negative', async () => {
  const output = await runSession('3', '900.00', '3', '100.01', '1', '4');

  assertOutputContains(output, 'Amount debited. New balance: 000100.00');
  assertOutputContains(output, 'Insufficient funds for this debit.');
  assertOutputContains(output, 'Current balance: 000100.00');
});

test('TC-010: rejects a debit that exceeds the balance remaining after an earlier debit', async () => {
  const output = await runSession('3', '600.00', '3', '400.01', '1', '4');

  assertOutputContains(output, 'Amount debited. New balance: 000400.00');
  assertOutputContains(output, 'Insufficient funds for this debit.');
  assertOutputContains(output, 'Current balance: 000400.00');
});

test('TC-011: reports an invalid numeric menu choice and keeps the balance unchanged', async () => {
  const output = await runSession('5', '1', '4');

  assertOutputContains(output, 'Invalid choice, please select 1-4.');
  assertOutputContains(output, 'Current balance: 001000.00');
});

test('TC-012: rejects a menu choice below the valid range', async () => {
  const output = await runSession('0', '1', '4');

  assertOutputContains(output, 'Invalid choice, please select 1-4.');
  assertOutputContains(output, 'Current balance: 001000.00');
});

test('TC-013: returns to the menu after invalid, credit, and debit operations', async () => {
  const output = await runSession('5', '1', '2', '10.00', '3', '5.00', '1', '4');

  assertOutputContains(output, 'Invalid choice, please select 1-4.');
  assertOutputContains(output, 'Amount credited. New balance: 001010.00');
  assertOutputContains(output, 'Amount debited. New balance: 001005.00');
  assertOutputContains(output, 'Current balance: 001005.00');
});

test('TC-014: exits when choice 4 is selected', async () => {
  const output = await runSession('4');

  assertOutputContains(output, 'Exiting the program. Goodbye!');
  assert.equal((output.match(/Account Management System/g) || []).length, 1);
});

test('TC-015: retains the updated balance across operations in one session', async () => {
  const output = await runSession('1', '2', '25.00', '3', '10.00', '1', '4');

  assertOutputContains(output, 'Current balance: 001000.00');
  assertOutputContains(output, 'Amount credited. New balance: 001025.00');
  assertOutputContains(output, 'Amount debited. New balance: 001015.00');
  assertOutputContains(output, 'Current balance: 001015.00');
});

test('TC-016: resets the balance when the application is restarted', async () => {
  const firstRun = await runSession('2', '25.00', '4');
  const secondRun = await runSession('1', '4');

  assertOutputContains(firstRun, 'Amount credited. New balance: 001025.00');
  assertOutputContains(secondRun, 'Current balance: 001000.00');
});

test('rejects malformed amounts and reprompts without changing the balance', async () => {
  const output = await runSession('2', '1.234', '10.25', '1', '4');

  assertOutputContains(output, 'Invalid amount.');
  assertOutputContains(output, 'Amount credited. New balance: 001010.25');
  assertOutputContains(output, 'Current balance: 001010.25');
});

test('rejects a credit that would exceed the COBOL balance field limit', async () => {
  const output = await runSession('2', '998999.99', '2', '0.01', '1', '4');

  assertOutputContains(output, 'Amount credited. New balance: 999999.99');
  assertOutputContains(output, 'Credit exceeds the maximum account balance.');
  assertOutputContains(output, 'Current balance: 999999.99');
});
