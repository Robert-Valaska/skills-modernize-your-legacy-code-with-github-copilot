# COBOL Student Account Test Plan

This test plan validates the current COBOL application's student account business logic and implementation behavior. Execute it against a fresh application instance unless a case states otherwise.

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Application starts and displays the account menu | The COBOL application has compiled successfully; no application instance is running | 1. Start the application. 2. Observe the opening screen. | The app displays the `Account Management System` header, options `1. View Balance`, `2. Credit Account`, `3. Debit Account`, and `4. Exit`, and prompts for choice `1-4`. | | Not Run | |
| TC-002 | View the initial student account balance | Start a fresh application instance | 1. Enter `1` at the main menu. | The app reads and displays `001000.00` as the current balance. The balance remains unchanged. | | Not Run | COBOL displays the PIC 9(6)V99 value as a zero-padded numeric value. |
| TC-003 | View the balance after a credit | Start a fresh application instance; credit `150.25` in TC-004 or use an equivalent prepared account state | 1. Enter `2`, then enter `150.25`. 2. Enter `1` at the main menu. | The credit is displayed and the balance is stored as `001150.25`; option `1` displays `001150.25`. | | Not Run | |
| TC-004 | Credit the student account | Start a fresh application instance | 1. Enter `2` at the main menu. 2. Enter `150.25` at the credit prompt. | The app reads the stored balance, adds `150.25`, stores the updated balance, and displays `Amount credited. New balance: 001150.25`. | | Not Run | |
| TC-005 | Credit with a zero amount | Start a fresh application instance | 1. Enter `2` at the main menu. 2. Enter `0`. | The app processes the credit operation and displays an unchanged balance of `001000.00`. No negative or balance-changing side effect occurs. | | Not Run | Zero credit behavior is permitted by the implementation because it has no minimum-credit rule. |
| TC-006 | Debit an amount covered by the balance | Start a fresh application instance | 1. Enter `3` at the main menu. 2. Enter `250.50` at the debit prompt. | The app reads `001000.00`, subtracts `250.50`, stores `000749.50`, and displays `Amount debited. New balance: 000749.50`. | | Not Run | |
| TC-007 | Debit an amount equal to the balance | Start a fresh application instance | 1. Enter `3` at the main menu. 2. Enter `1000.00` at the debit prompt. | The debit is accepted because it is equal to the available balance. The stored and displayed balance is `000000.00`. | | Not Run | |
| TC-008 | Reject a debit greater than the balance | Start a fresh application instance | 1. Enter `3` at the main menu. 2. Enter `1000.01` at the debit prompt. | The app displays `Insufficient funds for this debit.` and does not change or write the balance. The balance remains `001000.00`. | | Not Run | |
| TC-009 | Reject a debit that would make the balance negative | Start after a debit or credit has established a balance of `100.00` | 1. Enter `3` at the main menu. 2. Enter `100.01` at the debit prompt. | The app displays `Insufficient funds for this debit.` and leaves the established balance unchanged. The account never becomes negative. | | Not Run | |
| TC-010 | Reject repeated debits that exceed the remaining balance | Start a fresh application instance | 1. Debit `600.00`. 2. Debit `400.01`.  | The first debit updates the balance to `000400.00`. The second debit is rejected with `Insufficient funds for this debit.` and the final balance remains `000400.00`. | | Not Run | |
| TC-011 | Invalid numeric menu choice | Start a fresh application instance | 1. Enter `5` at the main menu. 2. Return to the menu. | The app displays `Invalid choice, please select 1-4.` and returns to the menu without changing the balance. | | Not Run | |
| TC-012 | Menu choice below the valid range | Start a fresh application instance | 1. Enter `0` at the main menu. 2. Return to the menu. | The app displays `Invalid choice, please select 1-4.` and returns to the menu without changing the balance. | | Not Run | |
| TC-013 | Menu remains available after valid and invalid operations | Start a fresh application instance | 1. Enter `5`. 2. Enter `1`. 3. Enter `2`, then enter `10.00`. 4. Enter `3`, then enter `5.00`. 5. Enter `1`. | Each operation produces the expected result, the app returns to the menu after each operation, and the final balance is `001005.00`. | | Not Run | Sequence: initial `001000.00`, invalid choice unchanged, credit to `001010.00`, debit to `001005.00`. |
| TC-014 | Exit the application | Start a fresh application instance | 1. Enter `4` at the main menu. | The app stops repeating the menu and displays `Exiting the program. Goodbye!`. | | Not Run | |
| TC-015 | Account balance is retained across operations in one session | Start a fresh application instance | 1. View the initial balance. 2. Credit `25.00`. 3. Debit `10.00`. 4. View the balance. | The initial balance is `001000.00`; the credit updates it to `001025.00`; the debit updates it to `001015.00`; the final view displays `001015.00`. | | Not Run | This validates the `READ` and `WRITE` operations through `DataProgram`. |
| TC-016 | Balance does not persist after application restart | Complete TC-015 and exit normally | 1. Exit the application. 2. Restart the application. 3. Enter `1` at the main menu. | The restarted app begins with the original fixed balance of `001000.00`, not the final balance from the previous session. | | Not Run | `DataProgram` stores state in memory only and is reset on process startup. |

## Test Execution Summary

| Metric | Value |
|---|---|
| Total test cases | 16 |
| Passed | |
| Failed | |
| Not run | |
| Tester | |
| Test date | |
| Application build/version | |
| Notes | |
