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
con.commit()
con.close()



app = FastAPI()
@app.post("/start")
async def start():
    insert = (
        "INSERT INTO sessions (startenergy, start) "
	    "VALUES (?, julianday('now'));"
    ) 
	

@app.post("/items/")
async def create_item(item: Item):
    item_dict = item.model_dump()
    if item.tax is not None:
        price_with_tax = item.price + item.tax
        item_dict.update({"price_with_tax": price_with_tax})
    return item_dict
