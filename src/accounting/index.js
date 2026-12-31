'use strict';

const readline = require('node:readline');

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;

function formatBalance(cents) {
  const wholeUnits = Math.floor(cents / 100)
    .toString()
    .padStart(6, '0');
  const fractionalUnits = (cents % 100).toString().padStart(2, '0');
  return `${wholeUnits}.${fractionalUnits}`;
}

function parseAmount(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const wholeUnits = Number(match[1]);
  const fractionalUnits = Number((match[2] || '').padEnd(2, '0'));
  const cents = wholeUnits * 100 + fractionalUnits;
  return cents <= MAX_AMOUNT_CENTS ? cents : null;
}

async function runAccountingApp({ input = process.stdin, output = process.stdout } = {}) {
  const terminal = readline.createInterface({ input, crlfDelay: Infinity });
  const lines = terminal[Symbol.asyncIterator]();
  let balance = INITIAL_BALANCE_CENTS;
  let exited = false;

  async function prompt(message) {
    output.write(message);
    const { value, done } = await lines.next();
    return done ? null : value.trim();
  }

  while (!exited) {
    output.write(
      '--------------------------------\n' +
        'Account Management System\n' +
        '1. View Balance\n' +
        '2. Credit Account\n' +
        '3. Debit Account\n' +
        '4. Exit\n' +
        '--------------------------------\n',
    );

    const choice = await prompt('Enter your choice (1-4): \n');
    if (choice === null) {
      break;
    }

    if (choice === '1') {
      output.write(`Current balance: ${formatBalance(balance)}\n`);
      continue;
    }

    if (choice === '2' || choice === '3') {
      const operation = choice === '2' ? 'credit' : 'debit';
      let amount;

      while (amount === undefined) {
        const enteredAmount = await prompt(`Enter ${operation} amount: \n`);
        if (enteredAmount === null) {
          exited = true;
          break;
        }

        amount = parseAmount(enteredAmount);
        if (amount === null) {
          amount = undefined;
          output.write(
            'Invalid amount. Enter a non-negative amount with up to 6 whole digits and 2 decimal places.\n',
          );
        }
      }

      if (exited) {
        break;
      }

      if (choice === '2') {
        if (amount > MAX_AMOUNT_CENTS - balance) {
          output.write('Credit exceeds the maximum account balance.\n');
          continue;
        }

        balance += amount;
        output.write(`Amount credited. New balance: ${formatBalance(balance)}\n`);
      } else if (balance >= amount) {
        balance -= amount;
        output.write(`Amount debited. New balance: ${formatBalance(balance)}\n`);
      } else {
        output.write('Insufficient funds for this debit.\n');
      }
      continue;
    }

    if (choice === '4') {
      exited = true;
    } else {
      output.write('Invalid choice, please select 1-4.\n');
    }
  }

  terminal.close();
  if (exited) {
    output.write('Exiting the program. Goodbye!\n');
  }
  return balance;
}

if (require.main === module) {
  runAccountingApp().catch((error) => {
    console.error('Failed to run the accounting application:', error);
    process.exitCode = 1;
  });
}

module.exports = { formatBalance, parseAmount, runAccountingApp };
