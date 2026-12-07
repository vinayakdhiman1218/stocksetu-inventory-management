"""Vercel Python serverless function entrypoint."""
import sys
import os

# Add backend to path
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'backend')
sys.path.insert(0, os.path.abspath(backend_dir))
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.main import app

handler = app
