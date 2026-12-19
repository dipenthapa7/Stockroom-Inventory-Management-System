# Stockroom functional requirements

Each number links one Trello story to the same numbered activity diagram, sequence diagram and original Excel test. Values are in NPR.

## FR01  Admin Login

**US01**  As an admin, I want to log in to the system so that I can securely access inventory information.

Allow a valid admin to sign in and out. Reject bad credentials and the wrong role.

### Acceptance criteria for TC01

- I can enter my email and password.
- I can log in using valid credentials.
- I can see an error message for invalid credentials.
- I can access the admin dashboard.
- I can securely log out of the system.

## FR02  Staff Login

**US02**  As a staff member, I want to log in to the system so that I can perform assigned tasks.

Open the staff dashboard after staff login. Block changes to product details.

### Acceptance criteria for TC02

- I can enter my login credentials.
- I can log in using valid credentials.
- I can see an error message for incorrect credentials.
- I can access authorized staff features.
- I can securely log out of the system.

## FR03  Add Product

**US03**  As an admin, I want to add new products so that I can maintain product records.

Save a named product with category, nonnegative price and opening quantity. Show it in the catalogue.

### Acceptance criteria for TC03

- I can enter the product name and details.
- I can select a product category.
- I can enter the product price and quantity.
- I can save the new product.
- I can view the newly added product in the product list.

## FR04  Update Product

**US04**  As an admin, I want to update product details so that product information remains accurate.

Edit the selected product and keep its identifier. Reject blank names and negative prices.

### Acceptance criteria for TC04

- I can select an existing product.
- I can view the current product details.
- I can modify the product information.
- I can save the updated details.
- I can view the updated product information.

## FR05  Stock-In Management

**US05**  As a staff member, I want to record stock-in transactions so that newly received products are added to inventory.

Add a positive delivery quantity once and save a matching history entry.

### Acceptance criteria for TC05

- I can select a product from the product list.
- I can enter the received stock quantity.
- I can save the stock-in transaction.
- I can see the updated product quantity.
- I can view the stock-in transaction history.

## FR06  Stock-Out Management

**US06**  As a staff member, I want to record stock-out transactions so that removed products are deducted from inventory.

Reject zero, negative or excessive issues. Deduct valid issues and record them once.

### Acceptance criteria for TC06

- I can select a product from the product list.
- I can enter the outgoing stock quantity.
- I can see an error message if stock is insufficient.
- I can save the stock-out transaction.
- I can view the updated quantity and transaction history.

## FR07  Low-Stock Notification

**US07**  As an admin, I want to receive low-stock notifications so that I can restock products on time.

Show items below their minimum. Clear the alert when the balance reaches the minimum.

### Acceptance criteria for TC07

- I can set the minimum stock level for products.
- I can view products with low stock.
- I can receive notifications when stock falls below the minimum level.
- I can identify products that require restocking.
- I can see the notification cleared after sufficient restocking.

## FR08  Purchase Management

**US08**  As a staff member, I want to record purchase details so that new purchases are tracked.

Record supplier, item, quantity and cost. Keep the order pending until Stock-In records delivery.

### Acceptance criteria for TC08

- I can select a supplier and product.
- I can enter the purchase quantity and price.
- I can view the total purchase amount.
- I can save the purchase transaction.
- I can view the purchase history.

## FR09  Sales Management

**US09**  As a staff member, I want to record sales transactions so that sold products are deducted from available stock.

Check stock, deduct the sale once and issue a dated receipt with a unique number, item, quantity, unit price and total.

### Acceptance criteria for TC09

- I can select products for sale.
- I can enter the sales quantity.
- I can view the total sales amount.
- I can save the sale and automatically deduct the stock once.
- I can generate a sales receipt.

## FR10  Inventory Report

**US10**  As an admin, I want to generate inventory reports so that I can monitor stock levels.

Filter movements by valid dates and download the report. Reject missing, invalid or reversed dates.

### Acceptance criteria for TC10

- I can view available product quantities.
- I can select a date range for the report.
- I can view stock-in and stock-out records.
- I can generate an inventory report.
- I can download the generated report.
