Understanding ERP Database Structure

A Pharmacy ERP database is divided into:

1. Master Tables

These store relatively static data.

Examples:

roles
users
suppliers
manufacturers
categories
warehouses
racks
medicines
2. Transaction Tables

These store daily business operations.

Examples:

purchase_requests
purchase_orders
grn
supplier_invoices
stock_movements
prescriptions
sales_invoices
payments
Start With Core Master Tables

Do not design all 50+ tables at once.

Start with:

1. roles
2. users
3. categories
4. manufacturers
5. suppliers
6. warehouses
7. racks
8. medicines
Table 1: Roles

Purpose:

Controls permissions.

Example:

Admin
Pharmacist
Store Manager
Cashier

Structure:

Column	Type
id	UUID
name	VARCHAR
description	TEXT
created_at	TIMESTAMP
updated_at	TIMESTAMP
Table 2: Users

Purpose:

Stores ERP users.

Structure:

Column	Type
id	UUID
username	VARCHAR
email	VARCHAR
password	VARCHAR
role_id	UUID
is_active	BOOLEAN
created_at	TIMESTAMP
updated_at	TIMESTAMP

Relationship:

roles
   │
   └── users

One role → many users.

Table 3: Categories

Purpose:

Medicine classification.

Examples:

Tablet
Capsule
Injection
Syrup
Cream
Drops

Structure:

Column	Type
id	UUID
category_name	VARCHAR
description	TEXT
status	BOOLEAN
Table 4: Manufacturers

Purpose:

Medicine manufacturers.

Examples:

Sun Pharma
Cipla
Dr Reddy's
Mankind

Structure:

Column	Type
id	UUID
manufacturer_name	VARCHAR
gst_number	VARCHAR
contact_person	VARCHAR
phone	VARCHAR
email	VARCHAR
address	TEXT
status	BOOLEAN
Table 5: Suppliers

Purpose:

Vendors from whom medicines are purchased.

Structure:

Column	Type
id	UUID
supplier_name	VARCHAR
gst_number	VARCHAR
phone	VARCHAR
email	VARCHAR
address	TEXT
credit_limit	DECIMAL
payment_terms	VARCHAR
status	BOOLEAN
Table 6: Warehouses

Purpose:

Stores medicine stock.

Examples:

Main Pharmacy
Central Store
Emergency Store

Structure:

Column	Type
id	UUID
warehouse_name	VARCHAR
code	VARCHAR
location	VARCHAR
status	BOOLEAN
Table 7: Racks

Purpose:

Physical storage locations.

Example:

Rack-A1
Rack-A2
Rack-B1
Rack-C5

Structure:

Column	Type
id	UUID
warehouse_id	UUID
rack_code	VARCHAR
description	TEXT
status	BOOLEAN

Relationship:

warehouse
    │
    └── racks

One warehouse → many racks.

Table 8: Medicines

This is the most important master table.

Structure:

Column	Type
id	UUID
medicine_code	VARCHAR
medicine_name	VARCHAR
generic_name	VARCHAR
category_id	UUID
manufacturer_id	UUID
unit	VARCHAR
hsn_code	VARCHAR
gst_percentage	DECIMAL
purchase_price	DECIMAL
selling_price	DECIMAL
reorder_level	INTEGER
storage_type	VARCHAR
description	TEXT
status	BOOLEAN
Medicine Relationships
category
    │
    └── medicines

manufacturer
    │
    └── medicines