# COBOL Student Account System

This directory documents the legacy COBOL application in `src/cobol/`. The application provides a command-line interface for viewing a student's account balance and for recording credits and debits.

## COBOL file responsibilities

### `main.cob`

`main.cob` is the entry point for the account management system.

Key functions:

- Displays the account menu.
- Accepts a menu choice from `1` through `4`.
- Calls `Operations` with a fixed-width operation code:
  - `TOTAL ` for viewing the balance.
  - `CREDIT` for adding funds.
  - `DEBIT ` for subtracting funds.
- Repeats until the exit choice is selected.
- Handles choices outside `1` through `4` as invalid input.

### `operations.cob`

`operations.cob` implements the account operations exposed by `main.cob`.

Key functions:

- `TOTAL ` reads the current balance through `DataProgram` and displays it.
- `CREDIT` prompts for an amount, reads the stored balance, adds the amount, writes the new balance through `DataProgram`, and displays the result.
- `DEBIT ` prompts for an amount and reads the stored balance.
  - If the balance covers the full debit, it subtracts the amount, writes the new balance, and displays the result.
  - If the balance is lower than the debit, it displays an insufficient-funds message and leaves the balance unchanged.

### `data.cob`

`data.cob` owns the in-memory student account balance.

Key functions:

- Initializes the balance to `1000.00`.
- Handles the `READ` operation by copying the stored balance into the caller's balance field.
- Handles the `WRITE` operation by copying the caller's balance into storage.
- Acts as the shared data boundary between the menu program and account operations.

## Student account business rules

- The account starts with a balance of `1000.00`.
- The balance is represented as a numeric field with six integer digits and two decimal digits.
- Viewing the account does not change the balance.
- A credit increases the balance by the entered amount.
- A debit is allowed only when the current balance is greater than or equal to the debit amount.
- A debit that exceeds the available balance is rejected; no partial debit or negative balance is created.
- Balance changes are not written to external storage. `DataProgram` stores the value in memory for the lifetime of the running application.
- Menu operation names and PIC `X(6)` values must use the exact fixed-width codes documented above.

## Data flow

```mermaid
flowchart TD
    A[User] --> B[main.cob: Account menu]
    B -->|TOTAL| C[operations.cob]
    B -->|CREDIT| C
    B -->|DEBIT| C
    C -->|READ| D[data.cob: Stored balance]
    D -->|Current balance| C
    C -->|Apply credit or approved debit| E[Updated balance]
    E -->|WRITE| D
    C -->|Display result or insufficient-funds message| A
```

## Application sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant Main as main.cob
    participant Operations as operations.cob
    participant Data as data.cob

    loop Until exit is selected
        Main->>User: Display menu
        User->>Main: Enter choice 1-4

        alt Choice 1 - View balance
            Main->>Operations: Call Operations("TOTAL ")
            Operations->>Data: READ balance
            Data-->>Operations: Current balance
            Operations-->>User: Display current balance
        else Choice 2 - Credit account
            Main->>Operations: Call Operations("CREDIT")
            Operations-->>User: Prompt for credit amount
            User->>Operations: Enter credit amount
            Operations->>Data: READ balance
            Data-->>Operations: Current balance
            Operations->>Operations: Add credit to balance
            Operations->>Data: WRITE updated balance
            Data-->>Operations: Balance stored
            Operations-->>User: Display new balance
        else Choice 3 - Debit account
            Main->>Operations: Call Operations("DEBIT ")
            Operations-->>User: Prompt for debit amount
            User->>Operations: Enter debit amount
            Operations->>Data: READ balance
            Data-->>Operations: Current balance

            alt Debit is less than or equal to balance
                Operations->>Operations: Subtract debit from balance
                Operations->>Data: WRITE updated balance
                Data-->>Operations: Balance stored
                Operations-->>User: Display new balance
            else Insufficient funds
                Operations-->>User: Display insufficient-funds message
            end
        else Choice 4 - Exit
            Main->>Main: Set continue flag to NO
        else Invalid choice
            Main-->>User: Display invalid-choice message
        end
    end

    Main-->>User: Display goodbye message
```

## Node.js application

The modernized application is in `src/accounting/index.js`. It retains the same menu and in-session balance behavior while representing money as integer cents.

Run it from the application directory:

```sh
cd src/accounting
npm install
npm start
```

In VS Code, select **Run Student Accounting App** from the Run and Debug view to launch it in the integrated terminal.

Run the automated business-logic tests from the same directory with `npm test`.
