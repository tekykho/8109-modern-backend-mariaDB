 -- DML: insert row
    insert into parents (first_name, last_name) values ("Ah Kow", "Tan");

-- DML: insert a row with foreign key dependency
    insert into students (parent_id, first_name, last_name, dob, swimming_level) values(1, "Ah Mew", "Tan", "2020-06-09", 1);

-- insert multiple rows at the same time
insert into parents (first_name, last_name) values ("Jon", "Snow"), ("Adam", "Smith"), ("Tony", "Stare");

-- update a table
-- update <name of table> set <col1>=<value1>, ,col2>=<value2> .... where <cond>
update parents set first_name="John" where parent_id = 2;

-- delete from <parents> where <cond>
delete from parents where parent_id = 2;