"""Vercel's FastAPI entrypoint for the StockSetu backend."""

import sys
import os

# Ensure the backend package is importable from this directory
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend"))

from app.main import app

handler = app
