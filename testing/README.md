# Stockroom testing record

[Excel test matrix](Stockroom_Test_Matrix.xlsx) · [Original ten test cases](Inventory_Management_System_10_Test_Cases_Bipin_Dipen.xlsx) · [Usability plan](Stockroom_Usability_Test_Plan_Final.docx)

The original workbook contains 80 planned steps. Its result cells retain their original wording. The new matrix has 22 separate checks. The 80 automated tests reported in the application README are a third source of evidence.

| Level | Passed | Failed | Pending |
| --- | ---: | ---: | ---: |
| Unit | 6 | 0 | 0 |
| Integration | 4 | 0 | 2 |
| System | 2 | 1 | 3 |
| User acceptance | 0 | 0 | 4 |
| **Total** | **12** | **1** | **9** |

## Inventory rules checked in isolation

The checks used Node.js 24.24.0 and the original [inventory rules](https://github.com/dipenthapa7/Stockroom-Inventory-Management-System/blob/f9c2207793a6fabd2eabdf0de2d6d978eb430e6d/src/lib/ims.js) and formatting functions at commit f9c2207. Each scenario started with a new in-memory product, a supplier and empty transaction lists. No browser storage or deployed records changed.

| ID | Function or workflow | Observation |
| --- | --- | --- |
| U01 | recordStockIn | Receiving 10 onto 30 returned 40. |
| U02 | recordStockOut | Requesting 29 from 28 returned a quantity error and left 28. |
| U03 | evaluateLowStock | With a minimum of 10, balances of 8, 10 and 15 produced alert counts of 1, 0 and 0. |
| U04 | createPurchase | Five units at NPR 100 cost NPR 500.00. |
| U05 | createSale | Three units at NPR 150 produced NPR 450.00. |
| U06 | buildReport | A blank start, February 30 and December 7–1 all returned the corresponding date error. |
| I04 | createPurchase and receivePurchase | The order left 30 units. One receipt raised the balance to 35, added one movement and marked the purchase received. |
| I05 | recordStockOut and stockOutHistory | Issuing 12 from 40 then requesting 29 left 28 units and only the first issue in history. |

## Browser and participant checks

[Browser observations](Browser_checks.md) cover I01, I02 and S01–S03. The direct administrator link returned a hosting error. The remaining checks include form interactions, saved data, report export and real participants. Enter an observation before changing the status in the matrix. Record participant decisions only after the session.
