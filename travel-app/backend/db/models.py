from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from .database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String, unique=True, index=True)
    dob = Column(DateTime)
    preferences = Column(JSON) # Stores onboarding quiz data
    hashed_password = Column(String)
    is_active = Column(Integer, default=1)

class Trip(Base):
    __tablename__ = "trips"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    start_city = Column(String)
    destination_ids = Column(JSON)
    duration_days = Column(Integer)
    total_cost = Column(Float)
    itinerary = Column(JSON)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User")
