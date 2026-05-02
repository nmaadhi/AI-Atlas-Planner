from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from db import models, database
from api import auth
from pydantic import BaseModel
from typing import List, Optional
import datetime

# Initialize Database
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Atlas Planner API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup
@app.on_event("startup")
async def startup_event():
    try:
        from api import ml_utils
        ml_utils.load_models()
    except ImportError as exc:
        print(f"ML features disabled; optional dependency missing: {exc}")

def get_ml_utils():
    try:
        from api import ml_utils
        return ml_utils
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"ML features are unavailable because an optional dependency is missing: {exc}",
        )

# Pydantic Schemas
class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    dob: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class OTPVerify(BaseModel):
    target: str
    otp: str

class QuizSubmit(BaseModel):
    age: int
    style: str
    group: str
    budget: str
    transport: str
    days: int
    members: int
    start_city: str

# Endpoints
@app.post("/auth/register")
async def register_user(data: UserCreate, db: Session = Depends(database.get_db)):
    email = data.email.strip().lower()
    if len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    existing_user = db.query(models.User).filter(models.User.email == email).first()
    if existing_user:
        raise HTTPException(status_code=409, detail="Account already exists. Please login.")

    dob_value = None
    if data.dob:
        try:
            dob_value = datetime.datetime.fromisoformat(data.dob)
        except ValueError:
            raise HTTPException(status_code=400, detail="DOB must be in YYYY-MM-DD format")

    user = models.User(
        name=data.name.strip(),
        email=email,
        phone=data.phone.strip() if data.phone else None,
        dob=dob_value,
        hashed_password=auth.get_password_hash(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = auth.create_access_token(data={"sub": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"email": user.email, "name": user.name},
    }

@app.post("/auth/login")
async def login_user(data: UserLogin, db: Session = Depends(database.get_db)):
    email = data.email.strip().lower()
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not auth.verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = auth.create_access_token(data={"sub": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"email": user.email, "name": user.name},
    }

@app.post("/auth/send-otp")
async def send_otp(email: str):
    email = email.strip().lower()
    result = auth.send_otp(email)
    if not result["sent"]:
        raise HTTPException(
            status_code=503,
            detail=f"OTP could not be emailed: {result['reason']}",
        )
    return {"message": "OTP sent to your email"}

@app.post("/auth/verify-otp")
async def verify_otp(data: OTPVerify, db: Session = Depends(database.get_db)):
    if auth.verify_otp(data.target, data.otp):
        # Generate JWT
        token = auth.create_access_token(data={"sub": data.target})
        return {"access_token": token, "token_type": "bearer"}
    raise HTTPException(status_code=400, detail="Invalid OTP")

@app.get("/places/recommend")
async def recommend(user_id: Optional[str] = None):
    ml_utils = get_ml_utils()
    # For now, returns generic content-based recs or top rated
    places = ml_utils.get_recommendations(user_id=user_id)
    return {"places": places}

@app.get("/search")
async def search(q: str):
    ml_utils = get_ml_utils()
    results = ml_utils.semantic_search(q)
    return {"results": results}

@app.post("/itinerary/generate")
async def generate_itinerary(quiz: QuizSubmit):
    import os
    import pandas as pd
    ml_utils = get_ml_utils()

    # 1. Load context from CSVs
    places_df = ml_utils.places_df
    hotels_df = pd.read_csv(os.path.join(ml_utils.DATA_DIR, "hotels.csv"))
    itineraries_df = pd.read_csv(os.path.join(ml_utils.DATA_DIR, "itineraries.csv"))
    
    # 2. Pick a destination (mocking one for simplicity, in reality would use recs)
    dest_id = ml_utils.get_recommendations(preferences=quiz.dict())[0]
    place = places_df[places_df['id'] == dest_id].iloc[0]
    
    # 3. Calculate costs (Phase 7 logic)
    # Get typical hotel price for budget tier
    hotel_tier = "budget" if "₹500" in quiz.budget else "mid" if "₹1500" in quiz.budget else "luxury"
    avg_hotel = hotels_df[(hotels_df['place_id'] == dest_id) & (hotels_df['type'] == hotel_tier)]['price_per_night'].mean()
    if pd.isna(avg_hotel): avg_hotel = 2000 # Fallback
    
    # Get daily activities
    activities = itineraries_df[itineraries_df['place_id'] == dest_id]
    
    day_plans = []
    subtotal = 0
    for day in range(1, quiz.days + 1):
        # Pick activity for the day
        act = activities[activities['day_number'] == (day % 3 + 1)].iloc[0] if not activities.empty else {"activity": "City Tour", "cost_estimate": 500}
        
        day_cost = avg_hotel + act['cost_estimate'] + 1000 # 1000 for food/misc
        subtotal += day_cost
        
        day_plans.append({
            "day": day,
            "place": place['name'],
            "activity": act['activity'],
            "hotel": f"{place['name']} {hotel_tier.capitalize()} Stay",
            "cost": day_cost
        })

    platform_fee = subtotal * 0.10
    total = subtotal + platform_fee

    return {
        "destination": place['name'],
        "subtotal": subtotal,
        "platform_fee": platform_fee,
        "total": total,
        "itinerary": day_plans
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
