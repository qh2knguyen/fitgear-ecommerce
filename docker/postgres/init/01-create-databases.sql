-- Runs once, on the first start of the Postgres container (empty volume).
-- One database per service; tables are created by each service's Flyway migrations.
CREATE DATABASE identity_db;
CREATE DATABASE order_db;
CREATE DATABASE payment_db;
