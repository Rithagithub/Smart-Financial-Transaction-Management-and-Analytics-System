# Smart Financial Transaction Platform

A beginner-friendly five-day full-stack project for managing small-business financial records.

## Features
- Create, view, update and delete transactions
- Track INCOME / EXPENSE and PENDING / COMPLETED / FAILED status
- Search and filter transactions
- Flag possible duplicate entries (same date, amount, type and description)
- Dashboard totals and monthly summary
- Export transaction records as CSV
- MySQL-ready schema and sample dataset

## Technology
- Backend: Java 25, Spring Boot 3.5, Spring Data JPA, MySQL
- Frontend: React + Vite
- API testing: Postman
- Dataset: `dataset/sample_transactions.csv`

## Prerequisites
Install:
1. JDK 25
2. Maven 3.9+
3. Node.js 20+ and npm
4. MySQL 8+

## 1. Create the database
Open MySQL Workbench and run:
```sql
CREATE DATABASE smart_finance;
```
Optional: import `database/schema_and_sample_data.sql` to create and populate the table directly. If you use the Spring Boot API, Hibernate creates the table automatically.

## 2. Configure the backend
Open `backend/src/main/resources/application.properties` and update the MySQL username/password to match your computer.

Default settings:
- database: `smart_finance`
- username: `root`
- password: `root`

Change the password if yours is different.

## 3. Run the backend
Open a terminal in the `backend` folder:
```bash
mvn spring-boot:run
```
Backend: http://localhost:8080
Test: http://localhost:8080/api/transactions

## 4. Run the frontend
Open another terminal in the `frontend` folder:
```bash
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## 5. Load sample dataset
The CSV is included for practice and demonstration. You can import it using MySQL Workbench's Table Data Import Wizard after the table exists, or add records through the application form. Avoid importing the CSV twice because it contains sample records that may be flagged as duplicates.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/transactions` | List all (optional `?search=` and `?type=` and `?status=`) |
| GET | `/api/transactions/{id}` | Get one |
| POST | `/api/transactions` | Create |
| PUT | `/api/transactions/{id}` | Update |
| DELETE | `/api/transactions/{id}` | Delete |
| GET | `/api/transactions/summary` | Dashboard totals |
| GET | `/api/transactions/export` | Download CSV |

## Beginner build order
1. Run the backend and confirm the API returns `[]`.
2. Run the frontend and add one transaction.
3. Check the record in MySQL Workbench.
4. Try search, filters, edit and delete.
5. Import/inspect the sample CSV.
6. Read the service code and understand validation and duplicate detection.

## Important
This is an educational demo. It does not connect to banks, move money, or provide financial advice. All included records are synthetic.
