# Stakeholder analysis

Dipen Thapa demonstrates the administrator role. Bipin Ghimire demonstrates the staff role. Only these two roles sign in. Supplier and customer needs are inferred from the purchase and sales workflows.

| Stakeholder | Influence | Need | Proposed review |
|---|---|---|---|
| Administrator | High | Accurate products, stock limits and reports. | Review edits and compare the low-stock list with the report. |
| Staff member | High | Fast entry and clear feedback when a quantity is wrong. | Walk through receiving, issuing and selling a product. |
| Supplier | Indirect | An order should record what was purchased. | Check the supplier and amount against the order at receipt. |
| Customer | Indirect | A correct price and a clear sales receipt. | Compare the printed quantity and total with the sale. |
| Project team | High | Consistent stories, diagrams and tests. | Review changes together before merging documents. |
| Instructor | High | Evidence of planning, design and testing. | Review the activity export, requirements, tests and merged pull request. |

## How the requirements were identified

The team’s materials include Trello stories, acceptance criteria, UML diagrams and Excel examples. Comparing these records separates the order from the delivery and resolves the alert boundary. No stakeholder interviews or completed participant sessions are assumed.

## Decision to review

A supplier may confirm an order before the items arrive. Staff should save the order and enter Stock-In only at delivery. The administrator can check the resulting movement. This prevents an order from increasing the displayed balance twice.
