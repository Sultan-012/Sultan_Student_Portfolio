-- Schema excerpt for the portfolio. Sample records omitted.
CREATE DATABASE FutureSmartSchoolDB;
GO
USE FutureSmartSchoolDB;
GO

CREATE TABLE Classes (
    class_id INT PRIMARY KEY,
    class_name NVARCHAR(50) NOT NULL,
    level_name NVARCHAR(50) NOT NULL,
    room_number NVARCHAR(20),
    capacity INT
);

CREATE TABLE Students (
    student_id INT PRIMARY KEY,
    student_name NVARCHAR(100) NOT NULL,
    birth_date DATE,
    address NVARCHAR(100),
    guardian_phone NVARCHAR(20),
    class_id INT,
    FOREIGN KEY (class_id) REFERENCES Classes(class_id)
);

CREATE TABLE Teachers (
    teacher_id INT PRIMARY KEY,
    teacher_name NVARCHAR(100) NOT NULL,
    specialization NVARCHAR(50),
    salary DECIMAL(10,2),
    phone NVARCHAR(20),
    hire_date DATE
);

CREATE TABLE Subjects (
    subject_id INT PRIMARY KEY,
    subject_name NVARCHAR(100) NOT NULL,
    subject_code NVARCHAR(20) UNIQUE,
    credit_hours INT,
    department NVARCHAR(50)
);

CREATE TABLE Schedule (
    schedule_id INT PRIMARY KEY,
    teacher_id INT,
    subject_id INT,
    class_id INT,
    day_name NVARCHAR(20),
    start_time TIME,
    end_time TIME,
    FOREIGN KEY (teacher_id) REFERENCES Teachers(teacher_id),
    FOREIGN KEY (subject_id) REFERENCES Subjects(subject_id),
    FOREIGN KEY (class_id) REFERENCES Classes(class_id)
);

CREATE TABLE Grades (
    grade_id INT PRIMARY KEY,
    student_id INT,
    subject_id INT,
    exam_type NVARCHAR(50),
    grade DECIMAL(5,2),
    FOREIGN KEY (student_id) REFERENCES Students(student_id),
    FOREIGN KEY (subject_id) REFERENCES Subjects(subject_id)
);

CREATE TABLE Attendance (
    attendance_id INT PRIMARY KEY,
    student_id INT,
    subject_id INT,
    attendance_date DATE,
    status NVARCHAR(20),
    FOREIGN KEY (student_id) REFERENCES Students(student_id),
    FOREIGN KEY (subject_id) REFERENCES Subjects(subject_id)
);

CREATE TABLE Payments (
    payment_id INT PRIMARY KEY,
    student_id INT,
    semester NVARCHAR(50),
    amount_paid DECIMAL(10,2),
    remaining_amount DECIMAL(10,2),
    payment_date DATE,
    FOREIGN KEY (student_id) REFERENCES Students(student_id)
);
