"""Compteurs d'applaudissements persistés dans SQLite."""

import sqlite3
from contextlib import closing


class VoteStore:
    def __init__(self, path):
        self.path = str(path)
        self._run("CREATE TABLE IF NOT EXISTS votes (id INTEGER PRIMARY KEY, total INTEGER NOT NULL)")

    def _run(self, query, params=()):
        with closing(sqlite3.connect(self.path, timeout=5)) as connection, connection:
            return connection.execute(query, params).fetchall()

    def totals(self):
        return dict(self._run("SELECT id, total FROM votes"))

    def applaud(self, work_id):
        rows = self._run(
            "INSERT INTO votes VALUES (?, 1) "
            "ON CONFLICT(id) DO UPDATE SET total = total + 1 RETURNING total",
            (work_id,),
        )
        return rows[0][0]
