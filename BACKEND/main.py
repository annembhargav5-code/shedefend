# =========================================================
# SHEDEFEND FINAL BACKEND
# =========================================================

from fastapi import FastAPI, Form, UploadFile, File, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean
from sqlalchemy.orm import declarative_base, sessionmaker, Session

import math
import os
import shutil

# =========================================================
# DELETE OLD DATABASE
# =========================================================

if os.path.exists("database.db"):
    os.remove("database.db")

# =========================================================
# FASTAPI
# =========================================================

app = FastAPI(title="SheDefend Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# DATABASE
# =========================================================

DATABASE_URL = "sqlite:///./database.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)

Base = declarative_base()

# =========================================================
# MODELS
# =========================================================

class Police(Base):

    __tablename__ = "police"

    id = Column(Integer, primary_key=True)

    username = Column(String, unique=True)

    password = Column(String)


class PoliceStation(Base):

    __tablename__ = "police_stations"

    id = Column(Integer, primary_key=True)

    state = Column(String)

    region = Column(String)

    name = Column(String)

    lat = Column(Float)

    lon = Column(Float)


class Alert(Base):

    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True)

    name = Column(String)

    phone = Column(String)

    state = Column(String)

    region = Column(String)

    lat = Column(Float)

    lon = Column(Float)

    nearest_police = Column(String)

    distance_km = Column(Float)

    rescued = Column(Boolean, default=False)

# =========================================================
# CREATE TABLES
# =========================================================

Base.metadata.create_all(bind=engine)

# =========================================================
# DB SESSION
# =========================================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()

# =========================================================
# POLICE STATIONS
# =========================================================

POLICE_STATIONS = [

    # ANDHRA PRADESH

    {
        "state":"Andhra Pradesh",
        "region":"Guntur",
        "name":"Guntur Police",
        "lat":16.3067,
        "lon":80.4365
    },

    {
        "state":"Andhra Pradesh",
        "region":"Vijayawada",
        "name":"Vijayawada Police",
        "lat":16.5062,
        "lon":80.6480
    },

    {
        "state":"Andhra Pradesh",
        "region":"Visakhapatnam",
        "name":"Visakhapatnam Police",
        "lat":17.6868,
        "lon":83.2185
    },

    {
        "state":"Andhra Pradesh",
        "region":"Tirupati",
        "name":"Tirupati Police",
        "lat":13.6288,
        "lon":79.4192
    },

    # TELANGANA

    {
        "state":"Telangana",
        "region":"Hyderabad",
        "name":"Hyderabad Police",
        "lat":17.3850,
        "lon":78.4867
    },

    {
        "state":"Telangana",
        "region":"Warangal",
        "name":"Warangal Police",
        "lat":17.9689,
        "lon":79.5941
    },

    {
        "state":"Telangana",
        "region":"Karimnagar",
        "name":"Karimnagar Police",
        "lat":18.4386,
        "lon":79.1288
    },

    # TAMIL NADU

    {
        "state":"Tamil Nadu",
        "region":"Chennai",
        "name":"Chennai Police",
        "lat":13.0827,
        "lon":80.2707
    },

    {
        "state":"Tamil Nadu",
        "region":"Madurai",
        "name":"Madurai Police",
        "lat":9.9252,
        "lon":78.1198
    },

    # KARNATAKA

    {
        "state":"Karnataka",
        "region":"Bangalore",
        "name":"Bangalore Police",
        "lat":12.9716,
        "lon":77.5946
    },

    {
        "state":"Karnataka",
        "region":"Mysore",
        "name":"Mysore Police",
        "lat":12.2958,
        "lon":76.6394
    },

    # KERALA

    {
        "state":"Kerala",
        "region":"Kochi",
        "name":"Kochi Police",
        "lat":9.9312,
        "lon":76.2673
    },

    # MAHARASHTRA

    {
        "state":"Maharashtra",
        "region":"Mumbai",
        "name":"Mumbai Police",
        "lat":19.0760,
        "lon":72.8777
    },

    # DELHI

    {
        "state":"Delhi",
        "region":"New Delhi",
        "name":"Delhi Police",
        "lat":28.6139,
        "lon":77.2090
    },

]

# =========================================================
# SEED DATA
# =========================================================

def seed_data():

    db = SessionLocal()

    admin = db.query(Police).filter(
        Police.username == "admin"
    ).first()

    if not admin:

        db.add(
            Police(
                username="admin",
                password="1234"
            )
        )

    for station in POLICE_STATIONS:

        db.add(
            PoliceStation(**station)
        )

    db.commit()

    db.close()

@app.on_event("startup")
def startup():

    seed_data()

# =========================================================
# DISTANCE
# =========================================================

def calculate_distance(lat1, lon1, lat2, lon2):

    R = 6371

    dLat = math.radians(lat2 - lat1)

    dLon = math.radians(lon2 - lon1)

    a = (
        math.sin(dLat / 2) ** 2
        +
        math.cos(math.radians(lat1))
        *
        math.cos(math.radians(lat2))
        *
        math.sin(dLon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

    return R * c

# =========================================================
# FIND NEAREST POLICE
# =========================================================

def find_nearest_police(db, state, region):

    station = db.query(PoliceStation).filter(
        PoliceStation.state == state,
        PoliceStation.region == region
    ).first()

    return station

# =========================================================
# POLICE LOGIN
# =========================================================

@app.post("/police-login")
async def police_login(
    request: Request,
    db: Session = Depends(get_db)
):

    data = await request.json()

    user = db.query(Police).filter(
        Police.username == data["username"],
        Police.password == data["password"]
    ).first()

    if user:

        return {
            "status":"success"
        }

    return {
        "status":"fail"
    }

# =========================================================
# NEAREST POLICE
# =========================================================

@app.get("/nearest-police")
def nearest_police(
    state: str,
    region: str,
    db: Session = Depends(get_db)
):

    station = find_nearest_police(
        db,
        state,
        region
    )

    if not station:

        return {
            "error":"No police station found"
        }

    return {

        "name": station.name,

        "state": station.state,

        "region": station.region,

        "lat": station.lat,

        "lon": station.lon
    }

# =========================================================
# SEND ALERT
# =========================================================

@app.post("/alert")
def send_alert(

    name: str = Form(...),

    phone: str = Form(...),

    state: str = Form(...),

    region: str = Form(...),

    lat: float = Form(...),

    lon: float = Form(...),

    audio: UploadFile = File(None),

    db: Session = Depends(get_db)
):

    station = find_nearest_police(
        db,
        state,
        region
    )

    distance = calculate_distance(
        lat,
        lon,
        station.lat,
        station.lon
    )

    new_alert = Alert(

        name=name,

        phone=phone,

        state=state,

        region=region,

        lat=lat,

        lon=lon,

        nearest_police=station.name,

        distance_km=round(distance, 2)
    )

    db.add(new_alert)

    db.commit()

    db.refresh(new_alert)

    # SAVE AUDIO

    if audio:

        os.makedirs(
            "audio_records",
            exist_ok=True
        )

        with open(
            f"audio_records/{new_alert.id}.wav",
            "wb"
        ) as buffer:

            shutil.copyfileobj(
                audio.file,
                buffer
            )

    return {

        "message":"Alert Sent",

        "nearest_police":station.name,

        "distance_km":round(distance, 2)
    }

# =========================================================
# GET ALERTS
# =========================================================

@app.get("/police-alerts")
def get_alerts(
    db: Session = Depends(get_db)
):

    alerts = db.query(Alert).filter(
        Alert.rescued == False
    ).all()

    return alerts

# =========================================================
# MARK SAFE
# =========================================================

@app.post("/mark-rescued/{alert_id}")
def mark_rescued(
    alert_id: int,
    db: Session = Depends(get_db)
):

    alert = db.query(Alert).filter(
        Alert.id == alert_id
    ).first()

    if alert:

        alert.rescued = True

        db.commit()

    return {
        "message":"Victim marked safe"
    }

# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():

    return {
        "status":"SheDefend Backend Running"
    }

# =========================================================
# RUN
# =========================================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )