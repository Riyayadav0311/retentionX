import sqlite3

conn = sqlite3.connect('database.db')  # This creates database.db file
c = conn.cursor()

# Create a table (example: users)
c.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    )
''')

conn.commit()
conn.close()
print("Database and users table created successfully.")
