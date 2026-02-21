from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

# create database
conn = sqlite3.connect("tasks.db")
conn.execute("""
CREATE TABLE IF NOT EXISTS tasks (
 id INTEGER PRIMARY KEY,
 task TEXT,
 done INTEGER DEFAULT 0
)
""")
conn.close()

@app.route("/tasks", methods=["GET"])
def get_tasks():
    conn = sqlite3.connect("tasks.db")
    cur = conn.cursor()
    cur.execute("SELECT * FROM tasks")
    rows = cur.fetchall()
    conn.close()

    return jsonify([
        {"id":r[0],"task":r[1],"done":r[2]}
        for r in rows
    ])

@app.route("/tasks", methods=["POST"])
def add_task():
    data = request.json
    conn = sqlite3.connect("tasks.db")
    conn.execute(
        "INSERT INTO tasks(task,done) VALUES(?,0)",
        (data["task"],)
    )
    conn.commit()
    conn.close()
    return jsonify({"status":"added"})

# NEW: toggle completion
@app.route("/tasks/<int:id>", methods=["PUT"])
def toggle(id):
    conn = sqlite3.connect("tasks.db")
    conn.execute("""
        UPDATE tasks
        SET done = CASE done WHEN 0 THEN 1 ELSE 0 END
        WHERE id=?
    """,(id,))
    conn.commit()
    conn.close()
    return jsonify({"status":"updated"})

@app.route("/tasks/<int:id>", methods=["DELETE"])
def delete_task(id):
    conn = sqlite3.connect("tasks.db")
    conn.execute("DELETE FROM tasks WHERE id=?",(id,))
    conn.commit()
    conn.close()
    return jsonify({"status":"deleted"})

app.run(debug=True)