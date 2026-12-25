<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2fcd1a3f-b420-4e3b-9f91-798b89d45091" /># SQL Command Visual Simulation Web App 🚀

An interactive, animated SQL command simulation web application designed specifically based on wireframe sketches. It visualizes how SQL commands operate under the hood inside a relational database management system, supporting all standard SQL & Oracle datatypes (`VARCHAR2`, `NUMBER`, `INT`, `DECIMAL`, etc.), primary key constraints, `ALTER TABLE` operations, and full responsiveness across mobile, tablet, and PC.

<img src="/image.png"></img>

---

## 🌟 Supported SQL Commands & Syntax

### 1. `ALTER TABLE` Operations (MySQL, Oracle, PostgreSQL, SQLite)
- **Modify Column Datatype**:
  ```sql
  ALTER TABLE employee MODIFY empname VARCHAR2(25);
  ALTER TABLE employee MODIFY COLUMN salary NUMBER(10, 2);
  ALTER TABLE employee MODIFY (empname VARCHAR2(25));
  ```
- **Change / Rename Column**:
  ```sql
  ALTER TABLE employee CHANGE empname full_name VARCHAR2(50);
  ALTER TABLE employee RENAME COLUMN empname TO full_name;
  ```
- **Add Column**:
  ```sql
  ALTER TABLE employee ADD designation VARCHAR2(30);
  ALTER TABLE students ADD email VARCHAR(100);
  ```
- **Drop Column**:
  ```sql
  ALTER TABLE employee DROP COLUMN salary;
  ```
- **Rename Table**:
  ```sql
  ALTER TABLE employee RENAME TO staff;
  RENAME TABLE employee TO staff;
  ```
- **Primary Key Constraints**:
  ```sql
  ALTER TABLE employee ADD PRIMARY KEY (empid);
  ALTER TABLE employee DROP PRIMARY KEY;
  ```
- **Truncate Table**:
  ```sql
  TRUNCATE TABLE employee;
  ```

### 2. Supported Datatypes
- **Oracle & SQL Server**: `VARCHAR2(n)`, `NUMBER`, `NUMBER(p, s)`, `RAW(n)`, `NVARCHAR2(n)`, `CLOB`, `BLOB`.
- **Standard SQL / MySQL / PostgreSQL**: `INT`, `INTEGER`, `BIGINT`, `SMALLINT`, `TINYINT`, `VARCHAR(n)`, `CHAR(n)`, `DECIMAL(p, s)`, `NUMERIC(p, s)`, `FLOAT`, `DOUBLE`, `DATE`, `DATETIME`, `TIMESTAMP`, `BOOLEAN`, etc.

### 3. Querying & DML Operations
- `SHOW DATABASES;`
- `USE <database_name>;`
- `SHOW TABLES;`
- `DESCRIBE <table_name>;` / `DESC <table_name>;`
- `SELECT * FROM <table_name>;`
- `SELECT col1, col2 FROM <table_name>;` (Orange lasso highlight simulation)
- `SELECT * FROM <table_name> WHERE <condition>;` (Animated laser scan)
- `SELECT * FROM <table_name> ORDER BY <col> [ASC|DESC];`
- `SELECT COUNT(*) FROM <table_name>;`
- `INSERT INTO <table_name> VALUES (...);` (With Primary Key duplicate detection)
- `UPDATE <table_name> SET col = val WHERE <condition>;`
- `DELETE FROM <table_name> WHERE <condition>;`
- `COMMIT;` / `ROLLBACK;` / `SAVEPOINT <name>;`

---

## 🚀 How to Run

1. Open `index.html` directly in any web browser (Google Chrome, Safari, Edge, Firefox).
2. Works 100% offline or online on any PC, tablet, or smartphone.
