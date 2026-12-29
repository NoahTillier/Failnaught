#main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import sqlite3
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from sessions import router as sessions_router

#implicitly creates sessions.db if none exists
DB_PATH = Path(__file__).resolve().parent / "sessions.db"
con = sqlite3.connect(DB_PATH)
cur = con.cursor()

#creates a table if none exists
sql = (
    "CREATE TABLE IF NOT EXISTS sessions ("
	"id INTEGER PRIMARY KEY AUTOINCREMENT,"
	"start REAL,"
	"endtime REAL,"
	"startenergy INTEGER,"
	"endenergy INTEGER,"
	"focusdepth INTEGER,"
	"status INTEGER DEFAULT 0,"
    "topic TEXT,"
    "pauseTime REAL"
	");"
)
	
#executes the code
cur.execute(sql)

#creates a unique index for status validation
cur.execute("""
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_session
    ON sessions(status)
    WHERE status = 0;
""")

con.commit()
con.close()


app = FastAPI()
app.include_router(sessions_router)


app.mount(
    "/", 
    StaticFiles(
        directory = Path(__file__).parent / "../frontend", 
        html=True
    ), 
    name="frontend"
)