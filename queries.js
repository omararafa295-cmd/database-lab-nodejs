/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 *   node queries.js
 *   npm run queries
 */

const { connectDb, getPool } = require('./db');

async function runQueries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: COUNT — how many courses per person (LEFT JOIN keeps people with 0 courses)
  console.log('\n── QUERY 1: Number of courses per person ──');

  const [courseCounts] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(c.idcourse) AS courseCount
    FROM person p
    LEFT JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    ORDER BY courseCount DESC
  `);

  courseCounts.forEach(row =>
    console.log(`  ${row.fName} ${row.lName} → ${row.courseCount} course(s)`)
  );

  // —— QUERY 2: only persons with more than 1 project
  console.log('\n── QUERY 2: Persons with more than 1 project ──');

  const [topPerson] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(pr.idproject) AS projectCount
    FROM person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING projectCount > 1
    ORDER BY projectCount DESC
  `);

  if (topPerson.length > 0) {
    topPerson.forEach(t =>
      console.log(`  ${t.fName} ${t.lName} — ${t.projectCount} project(s)`)
    );
  } else {
    console.log('  No data yet.');
  }

  // —— QUERY 3: DISTINCT — list unique countries in person table
  console.log('\n── QUERY 3: Unique countries ──');

  const [distinctCountries] = await pool.query(`
    SELECT DISTINCT country
    FROM person
    ORDER BY country ASC
  `);

  distinctCountries.forEach(row =>
    console.log(`  ${row.country || 'N/A'}`)
  );

  // —— QUERY 4: DELETE — remove persons with no city set
  // console.log('\n── QUERY 4: Delete persons with no city ──');

  // const [deleteResult] = await pool.query(`
  //   DELETE FROM person
  //   WHERE city IS NULL OR city = ''
  // `);

  // console.log(`  Deleted ${deleteResult.affectedRows} person(s) with no city.`);

// —— QUERY 5: UPDATE — update email for person with id = 1
console.log('\n── QUERY 5: Update email for person with id = 1 ──');

const [updateResult] = await pool.query(`
  UPDATE person p SET p.email = 'test@updated.com' where p.idperson = 1 ;
`);
console.log(`  Updated ${updateResult.affectedRows} person(s) email(s).`);

// ======================================== TASK =============================================================

  // —— TASK 1: Show persons enrolled in more than 2 courses
  console.log('\n── TASK 1: Persons enrolled in more than 2 courses ──');
  const [task1] = await pool.query(`
    SELECT CONCAT(p.fName, ' ', p.lName) AS fullName, COUNT(c.idcourse) AS courseCount
    FROM person p
    JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson, p.fName, p.lName
    HAVING courseCount > 2
  `);

  if (task1.length > 0) {
    task1.forEach(row => 
      console.log(`  ${row.fullName} -> ${row.courseCount} course(s)`)
    );
  } else {
    console.log('  No data matches this condition yet.');
  }

  // —— TASK 2: Distinct country and number of persons (> 2 persons)
  console.log('\n── TASK 2: Countries with more than 2 persons ──');
  const [task2] = await pool.query(`
    SELECT country, COUNT(idperson) AS personCount
    FROM person
    GROUP BY country
    HAVING personCount > 2
  `);

  if (task2.length > 0) {
    task2.forEach(row => 
      console.log(`  ${row.country} -> ${row.personCount} person(s)`)
    );
  } else {
    console.log('  No countries found with more than 2 persons.');
  }

  // —— TASK 3: Update email for persons with at least 1 project
  console.log('\n── TASK 3: Update email for persons with at least 1 project ──');
  const [task3] = await pool.query(`
    UPDATE person
    SET Email = CONCAT(fName, lName, '@company.com')
    WHERE idperson IN (
      SELECT DISTINCT person_idperson FROM project
    )
  `);
  console.log(`  Updated ${task3.affectedRows} person(s) email(s).`);

  // —— TASK 4: Delete courses for persons from a specific country
  console.log('\n── TASK 4: Delete courses for persons from a specific country ──');
  const targetCountry = 'France'; 
  const [task4] = await pool.query(`
    DELETE c 
    FROM course c
    JOIN person p ON c.person_idperson = p.idperson
    WHERE p.country = ?
  `, [targetCountry]);
  console.log(`  Deleted ${task4.affectedRows} course(s) belonging to persons from ${targetCountry}.`);

  // —— TASK 5: Average languages spoken per country (average > 1)
  console.log('\n── TASK 5: Average languages per country (average > 1) ──');
  const [task5] = await pool.query(`
    SELECT p.country, (COUNT(l.idlanguage) / COUNT(DISTINCT p.idperson)) AS avgLanguages
    FROM person p
    LEFT JOIN language l ON p.idperson = l.person_idperson
    GROUP BY p.country
    HAVING avgLanguages > 1
  `);

  if (task5.length > 0) {
    task5.forEach(row => {
      console.log(`  ${row.country} -> ${parseFloat(row.avgLanguages).toFixed(2)} average language(s)`);
    });
  } else {
    console.log('  No countries found where the average languages spoken is more than 1.');
  }

  await pool.end();
}

runQueries().catch(err => console.error('Error:', err.message));