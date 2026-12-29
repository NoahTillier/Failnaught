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

class Commit(BaseModel):
    endTime : int
    endEnergy : int
    focusDepth : int
    pauseTime : int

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

@router.patch("/stop/")
def pause(close : Commit):
    con = sqlite3.connect(DB_PATH)
    try :
        cur = con.cursor()

        #checks that there is an active function
        statfun = (
            "SELECT 1 FROM sessions "
            "WHERE status = 0 LIMIT 1;"
        )

        res = cur.execute(statfun)
        if res.fetchone() is None :
            raise HTTPException(
                status_code=409,
                detail="No session is currently active."
            )

        #the end function
        endfun = (
            "UPDATE sessions SET "
			    "endtime = ?, "
			    "endenergy = ?, "
			    "focusdepth = ?, "
			    "status = 1, "
                "pauseTime = ? "
		    "WHERE "
			    "status = 0;"
        )

        cur.execute(
            endfun,
            (close.endTime, close.endEnergy, close.focusDepth, close.pauseTime)
        )
    
        con.commit()

        return {"id" : cur.lastrowid}
    except sqlite3.IntegrityError:
        con.rollback()
        raise HTTPException(
            status_code=409,
            detail="No session is currently active."
        )
    finally:
        con.close()