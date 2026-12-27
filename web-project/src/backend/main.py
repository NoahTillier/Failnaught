from fastapi import FastAPI
from pydantic import BaseModel
import sqlite3

#implicitly creates sessions.db if none exists
con = sqlite3.connect("sessions.db")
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
    "topic TEXT"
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

class Init(BaseModel):
    startTime : int
    startEnergy : int
    topic : str | None = None

app = FastAPI()

@app.post("/start/")
def start(init : Init):
    con = sqlite3.connect("sessions.db")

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

        return {"id", cur.lastrowid}
    except sqlite3.IntegrityError:
        con.rollback()
        raise HTTPException(
            status_code=409,
            detail="A session is already active."
        )
    finally:
        con.close()


@app.post("/items/")
async def create_item(item: Item):
    item_dict = item.model_dump()
    if item.tax is not None:
        price_with_tax = item.price + item.tax
        item_dict.update({"price_with_tax": price_with_tax})
    return item_dict
