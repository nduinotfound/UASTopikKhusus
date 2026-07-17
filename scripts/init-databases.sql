-- SmartLearn Database Initialization
-- Creates individual databases for each microservice

CREATE DATABASE smartlearn_auth;
CREATE DATABASE smartlearn_users;
CREATE DATABASE smartlearn_courses;
CREATE DATABASE smartlearn_enrollments;
CREATE DATABASE smartlearn_assessments;
CREATE DATABASE smartlearn_payments;
CREATE DATABASE smartlearn_certificates;
CREATE DATABASE smartlearn_notifications;
CREATE DATABASE smartlearn_analytics;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE smartlearn_auth TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_users TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_courses TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_enrollments TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_assessments TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_payments TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_certificates TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_notifications TO smartlearn;
GRANT ALL PRIVILEGES ON DATABASE smartlearn_analytics TO smartlearn;
