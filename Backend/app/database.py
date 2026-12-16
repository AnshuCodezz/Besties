import sqlite3

database_path = "Backend/app/data/database.db"

database_connection = sqlite3.connect(database_path)

print("Database connection established successfully.")

database_connection.close()