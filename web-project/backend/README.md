Language: Python and FastAPI
To run: Activate venv. Then use "uv run fastapi dev"
API docs: Go to http://127.0.0.1:8000/docs in browser.
Change the entrypoint: change the pyproject.toml file to have:

[tool.fastapi]
entrypoint = "folder.filename:app"

This is the alternative to "uv run fastapi dev folder.filename.py"
