# SplitSmart – Smart Roommate Expense Manager

## Overview

SplitSmart is a responsive web application designed to simplify shared expense management among roommates. It helps users track expenses, split bills, calculate outstanding balances, manage monthly budgets and record settlements.

The application is built entirely using HTML, CSS and Vanilla JavaScript without relying on frontend frameworks or backend services.

## Features

### Dashboard Overview

- View total expenses, roommates and monthly spending.
- Monitor pending settlements.
- View recent expenses and roommate balances.
- Analyse category-wise spending and monthly budgets.

### Roommate Management

- Add, edit and delete roommates.
- Search roommates by their details.
- Prevent deletion of roommates associated with financial records.

### Expense Management

- Add, edit and delete expenses.
- Split expenses equally or using custom amounts.
- Assign payers and participants.
- Filter expenses by category, date and search keywords.

### Settlement Management

- Automatically calculate roommate balances.
- Generate settlement recommendations using a greedy algorithm.
- Mark settlements as paid.
- Maintain payment history.

### Budget Management

- Create monthly category-wise budgets.
- Track spending against budget limits.
- Display remaining amounts and budget utilisation.
- Identify approaching and exceeded budget limits.

### Additional Features

- Interactive landing page expense calculator.
- Responsive design for desktop, tablet and mobile devices.
- Persistent data storage using LocalStorage.
- Form validation and error handling.
- Dynamic user interface with Lucide icons.

## Technologies Used

| Technology        | Purpose                                |
| ----------------- | -------------------------------------- |
| HTML5             | Application structure                  |
| CSS3              | Styling and responsive design          |
| JavaScript (ES6+) | Application logic and DOM manipulation |
| LocalStorage      | Persistent browser-based data storage  |
| Lucide Icons      | User interface icons                   |
| Git & GitHub      | Version control                        |

## Project Structure

```text
SplitSmart/
├── css/
│   ├── style.css
│   ├── dashboard.css
│ 
├── js/
│   ├── main.js
│   └── dashboard.js
├── index.html
├── dashboard.html
└── README.md
```

## Technical Highlights

- Feature-based JavaScript code organisation.
- CRUD operations for roommates, expenses and budgets.
- Greedy settlement algorithm using the two-pointer technique.
- Map-based roommate balance calculations.
- Integer-based monetary calculations to reduce floating-point precision issues.
- Event delegation for dynamically generated elements.
- LocalStorage persistence with error handling and rollback mechanisms.
- Reusable utility functions and dynamic DOM rendering.

## Getting Started

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using the Live Server extension or directly in a web browser.
4. Navigate to the dashboard to start managing expenses.

No package installation or backend configuration is required.

## How It Works

1. Add roommates to the application.
2. Record shared expenses and select participants.
3. Choose an equal or custom splitting method.
4. View automatically calculated balances and settlement recommendations.
5. Record completed payments.
6. Set monthly budgets and monitor spending.

## Limitations

- Data is stored locally in the user's browser.
- Data is not synchronised across devices.
- The application records settlements but does not process actual financial transactions.

## Future Enhancements

- User authentication and authorisation.
- Cloud-based database integration.
- Multi-user data synchronisation.
- Expense report export.
- Payment gateway integration.
- Advanced spending analytics.

## Author

**Ajay Jeripothula**

GitHub: [Ajay-219](https://github.com/Ajay-219)

---


## Live Demo

[Click here to access SplitSmart](https://roommate-expense-manager-sage.vercel.app/)


Built to make shared expense management simple, transparent and organised.
