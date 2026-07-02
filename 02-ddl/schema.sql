-- create new database
create database swimming_coach;

-- show all databases
show databases;

-- set the current active database
use swimming_coach;

-- create table: tell sql to create a new tabl;e
-- followed by the name of the table to create
create table parents (
    parent_id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(45) NOT NULL,
    last_name VARCHAR(45)
) engine = innodb;

-- show all tables in the current active database
show tables;

-- create student table
create table students (
    student_id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    parent_id INT UNSIGNED NOT NULL,
    first_name VARCHAR(45) NOT NULL,
    last_name VARCHAR(45) ,
    dob DATETIME NOT NULL,
    swimming_level TINYINT NOT NULL
) engine = innodb;

-- add a constraint
-- the constraint that we are adding is the foreign key relationship
alter table students
    add constraint fk_parents_students
    foreign key(parent_id) references parents(parent_id)
    on delete cascade
    on update restrict;

    -- DML: insert row
    insert into parents (first_name, last_name) values ("Ah Kow", "Tan");

    -- DML: insert a row with foreign key dependency
    insert into students (parent_id, first_name, last_name, dob, swimming_level) values(1, "Ah Mew", "Tan", "2020-06-09", 1);

    create table locations (
        location_id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
        address VARCHAR(255) NOT NULL,
        open_at time,
        close_at time
    ) engine = innodb;

    -- how to add column into a table
    -- alter table <table name> add column <name of new column> <data type> <options>
    alter table locations add column name VARCHAR(255) NOT NULL;

    -- description of table
    description locations;

    -- how to modify column
    alter table locations modify column address VARCHAR(1000) NOT NULL;

    -- drop columns (delete columns)
    alter table locations drop column open_at;
    alter table locations drop column close_at;

    -- alter table is sujected to constraints (such as foreign key contrains)

    -- drop table
    drop table locations;
