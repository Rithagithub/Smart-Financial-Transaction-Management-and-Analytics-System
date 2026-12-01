CREATE DATABASE IF NOT EXISTS smart_finance;
USE smart_finance;

CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  description VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  transaction_date DATE NOT NULL,
  type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  reference_code VARCHAR(100)
);

INSERT INTO transactions (description, category, amount, transaction_date, type, status, reference_code) VALUES
('Website design payment','Services',18500.00,'2026-11-01','INCOME','COMPLETED','INV-1001'),
('Office rent','Rent',12000.00,'2026-11-02','EXPENSE','COMPLETED','EXP-2001'),
('Monthly product sales','Sales',32750.00,'2026-11-03','INCOME','COMPLETED','INV-1002'),
('Internet bill','Utilities',1499.00,'2026-11-04','EXPENSE','COMPLETED','EXP-2002'),
('Graphic design advance','Services',8000.00,'2026-11-05','INCOME','PENDING','INV-1003'),
('Office supplies','Supplies',2350.00,'2026-11-06','EXPENSE','COMPLETED','EXP-2003'),
('Consulting fee','Services',15000.00,'2026-11-07','INCOME','COMPLETED','INV-1004'),
('Team travel reimbursement','Travel',4200.00,'2026-11-08','EXPENSE','PENDING','EXP-2004'),
('Product sales - branch B','Sales',22100.00,'2026-11-09','INCOME','COMPLETED','INV-1005'),
('Electricity bill','Utilities',3100.00,'2026-11-10','EXPENSE','FAILED','EXP-2005');
