import { DatabaseSync } from "node:sqlite";

export const database = new DatabaseSync(":memory:");

try {
  // 3. Execute SQL statement to create a table
  database.exec(`
    CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  password TEXT NOT NULL
);



  `);
  console.log('Table "data" created');

  // 4. Create a prepared statement for inserting data
  database.prepare(
    "INSERT INTO users (name, password) VALUES ('Pedro', '1234'), ('Ana', '1010');"
  ).run();
  console.log("Generated Pedro and Ana Default users");
  
} catch (error) {
  console.error("An error occurred:", error);
} finally {
  // 8. Close the database connection
  // database.close();
  console.log("Database closed");
}
