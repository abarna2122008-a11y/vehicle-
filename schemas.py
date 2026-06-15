from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List


# --- Users ---
class UserBase(BaseModel):
    username: str = Field(..., min_length=1, max_length=255)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(..., min_length=1)


class User(UserBase):
    user_id: int

    class Config:
        from_attributes = True


class UserWithPassword(User):
    password: str


# --- Map_Search ---
class MapSearchBase(BaseModel):
    location_name: str = Field(..., min_length=1, max_length=255)
    search_time: str = Field(..., min_length=1)


class MapSearchCreate(MapSearchBase):
    user_id: int = Field(..., gt=0)


class MapSearch(MapSearchBase):
    search_id: int
    user_id: int

    class Config:
        from_attributes = True


# --- Travel_Distance ---
class TravelDistanceBase(BaseModel):
    distance_km: float = Field(..., gt=0)
    destination: str = Field(..., min_length=1, max_length=255)


class TravelDistanceCreate(TravelDistanceBase):
    user_id: int = Field(..., gt=0)


class TravelDistance(TravelDistanceBase):
    travel_id: int
    user_id: int

    class Config:
        from_attributes = True


# --- Nearby_Places ---
class NearbyPlaceBase(BaseModel):
    place_name: str = Field(..., min_length=1, max_length=255)
    category: Optional[str] = Field(None, max_length=100)


class NearbyPlaceCreate(NearbyPlaceBase):
    user_id: int = Field(..., gt=0)


class NearbyPlace(NearbyPlaceBase):
    place_id: int
    user_id: int

    class Config:
        from_attributes = True


# --- Notification_History ---
class NotificationBase(BaseModel):
    notification_time: str = Field(..., min_length=1)
    app_name: str = Field(..., min_length=1, max_length=100)
    content: str = Field(..., min_length=1)


class NotificationCreate(NotificationBase):
    user_id: int = Field(..., gt=0)


class Notification(NotificationBase):
    notification_id: int
    user_id: int
    esp32_pushed_time: Optional[str] = None

    class Config:
        from_attributes = True


# --- API response wrappers ---
class CreatedIdResponse(BaseModel):
    id: int


class UserListResponse(BaseModel):
    users: List[User]


class MapSearchListResponse(BaseModel):
    searches: List[MapSearch]


class TravelDistanceListResponse(BaseModel):
    travels: List[TravelDistance]


class NearbyPlaceListResponse(BaseModel):
    places: List[NearbyPlace]


class NotificationListResponse(BaseModel):
    notifications: List[Notification]
