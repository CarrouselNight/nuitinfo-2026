"""Compteurs d'applaudissements gardés en mémoire."""

from threading import Lock


class VoteStore:
    def __init__(self, _path=None):
        self._totals = {}
        self._lock = Lock()

    def totals(self):
        with self._lock:
            return dict(self._totals)

    def applaud(self, work_id):
        with self._lock:
            self._totals[work_id] = self._totals.get(work_id, 0) + 1
            return self._totals[work_id]