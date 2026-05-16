from sqlalchemy import Column, Integer, String, Float
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    phone = Column(String)

class PoliceStation(Base):
    __tablename__ = "police_stations"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    state = Column(String)
    region = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True)
    name = Column(String)
    phone = Column(String)
    state = Column(String)
    region = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)