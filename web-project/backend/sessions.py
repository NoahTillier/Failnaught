#sessions.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "sessions.db"
router = APIRouter()

class Init(BaseModel):
    startTime : int
    startEnergy : int
    topic : str | None = None

@router.post("/start/")
def start(init : Init):
    con = sqlite3.connect(DB_PATH)

    try :
        cur = con.cursor()

        #function to check that there are no started sessions
        statfun = (
            "SELECT 1 FROM sessions "
            "WHERE status = 0 LIMIT 1;"
        )

        res = cur.execute(statfun)
        if res.fetchone() is not None :
            raise HTTPException(
                status_code=409,
                detail="A session is already active."
            )
        
        #the start function
        insert = (
            "INSERT INTO sessions (start, startenergy, topic)"
	        "VALUES (?, ?, ?);"
        )

        cur.execute(
            insert, 
            (init.startTime, init.startEnergy, init.topic)
        )
    
        con.commit()

        return {"id" : cur.lastrowid}
    except sqlite3.IntegrityError:
        con.rollback()
        raise HTTPException(
            status_code=409,
            detail="A session is already active."
        )
    finally:
        con.close()