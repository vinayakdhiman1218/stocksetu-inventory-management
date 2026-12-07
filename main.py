"""Vercel FastAPI entrypoint for the StockSetu backend.

The deployment is a single Python function: the FastAPI app serves both the
JSON API and the built frontend (see the static mount at the end of
``backend/app/main.py``).
"""

import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
for _path in (_HERE, os.path.join(_HERE, "backend")):
    if _path not in sys.path:
        sys.path.insert(0, _path)

from app.main import app  # noqa: E402

handler = app
