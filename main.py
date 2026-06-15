from typing import Optional

from fastapi import FastAPI, HTTPException, Query

from database import db
from schemas import (
    User,
    UserCreate,
    UserListResponse,
    MapSearch,
    MapSearchCreate,
    MapSearchListResponse,
    TravelDistance,
    TravelDistanceCreate,
    TravelDistanceListResponse,
    NearbyPlace,
    NearbyPlaceCreate,
    NearbyPlaceListResponse,
    Notification,
    NotificationCreate,
    NotificationListResponse,
    CreatedIdResponse,
)
from utils import hash_password

app = FastAPI(
    title="Vehicle Location API",
    description="REST API for user, search, travel, place, and notification data.",
    version="1.0.0",
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


# --- User endpoints ---
@app.post("/users", response_model=CreatedIdResponse, status_code=201)
def create_user(user: UserCreate):
    user_id = db.insert_user(user.username, user.email, hash_password(user.password))
    if user_id is None:
        raise HTTPException(status_code=409, detail="Email already registered")
    return CreatedIdResponse(id=user_id)


@app.get("/users", response_model=UserListResponse)
def list_users():
    users = [
        User(user_id=row["user_id"], username=row["username"], email=row["email"])
        for row in db.get_users()
    ]
    return UserListResponse(users=users)


@app.get("/users/by-email/{email}", response_model=User)
def get_user_by_email(email: str):
    row = db.get_user_by_email(email)
    if row is None:
        raise HTTPException(status_code=404, detail="User not found")
    return User(user_id=row["user_id"], username=row["username"], email=row["email"])


# --- Map search endpoints ---
@app.post("/searches", response_model=CreatedIdResponse, status_code=201)
def create_search(search: MapSearchCreate):
    search_id = db.insert_search(search.user_id, search.location_name, search.search_time)
    return CreatedIdResponse(id=search_id)


@app.get("/searches", response_model=MapSearchListResponse)
def list_searches(user_id: Optional[int] = Query(None, gt=0)):
    searches = [MapSearch(**row) for row in db.get_searches(user_id)]
    return MapSearchListResponse(searches=searches)


# --- Travel distance endpoints ---
@app.post("/travel", response_model=CreatedIdResponse, status_code=201)
def create_travel(travel: TravelDistanceCreate):
    travel_id = db.insert_travel(travel.user_id, travel.distance_km, travel.destination)
    return CreatedIdResponse(id=travel_id)


@app.get("/travel", response_model=TravelDistanceListResponse)
def list_travel(user_id: Optional[int] = Query(None, gt=0)):
    travels = [TravelDistance(**row) for row in db.get_travel(user_id)]
    return TravelDistanceListResponse(travels=travels)


# --- Nearby places endpoints ---
@app.post("/places", response_model=CreatedIdResponse, status_code=201)
def create_place(place: NearbyPlaceCreate):
    place_id = db.insert_place(place.user_id, place.place_name, place.category)
    return CreatedIdResponse(id=place_id)


@app.get("/places", response_model=NearbyPlaceListResponse)
def list_places(user_id: Optional[int] = Query(None, gt=0)):
    places = [NearbyPlace(**row) for row in db.get_places(user_id)]
    return NearbyPlaceListResponse(places=places)


# --- Notification endpoints ---
@app.post("/notifications", response_model=CreatedIdResponse, status_code=201)
def create_notification(notification: NotificationCreate):
    notification_id = db.insert_notification(
        notification.user_id,
        notification.notification_time,
        notification.app_name,
        notification.content,
    )
    return CreatedIdResponse(id=notification_id)


@app.get("/notifications", response_model=NotificationListResponse)
def list_notifications(user_id: Optional[int] = Query(None, gt=0)):
    notifications = [Notification(**row) for row in db.get_notifications(user_id)]
    return NotificationListResponse(notifications=notifications)
