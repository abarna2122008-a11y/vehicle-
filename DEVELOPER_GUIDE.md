# Developer Guide: Vehicle Tracking Backend API

Welcome to the Vehicle Tracking Backend API developer guide! This document provides a comprehensive overview of the project's architecture, setup instructions, codebase structure, and API details.

## Project Overview

This project provides a backend service for a vehicle tracking and management system. It exposes a RESTful API built with **FastAPI** to handle user data, map search histories, travel distances, nearby place lookups, and notification histories (with support for IoT integrations like ESP32 devices). 

Data is stored persistently in a local **SQLite** database (`location.db`). 

## Tech Stack

- **Framework**: FastAPI
- **Server**: Uvicorn
- **Database**: SQLite3 (built-in Python library)
- **Data Validation & Serialization**: Pydantic

## Prerequisites

- Python 3.10+
- `pip` (Python package installer)

## Local Setup

1. **Clone the repository** (if you haven't already).
2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
   *Note: This will install `fastapi`, `uvicorn`, `pydantic`, and `pydantic-settings`.*

3. **Run the Development Server**:
   You can start the server using Uvicorn:
   ```bash
   uvicorn main:app --reload
   ```
   The API will be accessible at `http://127.0.0.1:8000`.

4. **Access the Interactive API Docs**:
   FastAPI automatically generates interactive documentation:
   - **Swagger UI**: `http://127.0.0.1:8000/docs`
   - **ReDoc**: `http://127.0.0.1:8000/redoc`

## Codebase Structure

- **`main.py`**: The entry point of the application. It initializes the FastAPI app and defines all the REST API endpoints (routes).
- **`database.py`**: Contains the `DatabaseManager` class that handles all SQLite interactions. It initializes the database schema (`location.db`) if it doesn't exist and provides methods for CRUD operations.
- **`schemas.py`**: Contains Pydantic models used strictly for request validation and response serialization for the FastAPI endpoints.
- **`models.py`**: Similar to `schemas.py`, but includes additional general-purpose models (like the `B64Response` wrapper) and shares the data structures used throughout the application.
- **`utils.py`**: Provides utility functions, including simple password hashing (`hash_password`) and Base64 encoding/decoding wrappers.
- **`schema.sql`**: A reference SQL script showing the relational database schema structure. (Note: The app actively creates its schema using the `CREATE TABLE` commands in `database.py`).
- **`requirements.txt`**: Project dependencies.

## Database Schema

The SQLite database consists of 5 main tables. They are all linked to the `Users` table via a foreign key `user_id` with `ON DELETE CASCADE` enabled.

1. **Users**: Stores `user_id`, `username`, `email`, and a hashed `password`.
2. **Map_Search**: Stores user search history (`location_name`, `search_time`).
3. **Travel_Distance**: Stores logged travel records (`distance_km`, `destination`).
4. **Nearby_Places**: Stores lookups for nearby places (`place_name`, `category`).
5. **Notification_History**: Stores notifications sent to the user (`notification_time`, `esp32_pushed_time`, `app_name`, `content`). The `esp32_pushed_time` field is specifically used to track when a notification was pushed to a connected ESP32 hardware device.

## API Endpoints

### Health Check
- `GET /health`: Returns `{"status": "ok"}` to verify the API is running.

### Users
- `POST /users`: Register a new user. Requires `username`, `email`, and `password`. Returns the new `user_id`.
- `GET /users`: Retrieve a list of all users.
- `GET /users/by-email/{email}`: Retrieve a specific user by their email address.

### Map Searches
- `POST /searches`: Log a new map search. Requires `user_id`, `location_name`, and `search_time`.
- `GET /searches`: Retrieve map searches. Optionally accepts a `user_id` query parameter to filter by user.

### Travel Distances
- `POST /travel`: Log a new travel distance. Requires `user_id`, `distance_km`, and `destination`.
- `GET /travel`: Retrieve travel distance logs. Optionally accepts a `user_id` query parameter.

### Nearby Places
- `POST /places`: Log a nearby place. Requires `user_id`, `place_name`, and an optional `category`.
- `GET /places`: Retrieve nearby place logs. Optionally accepts a `user_id` query parameter.

### Notifications
- `POST /notifications`: Log a notification. Requires `user_id`, `notification_time`, `app_name`, and `content`.
- `GET /notifications`: Retrieve notification logs. Optionally accepts a `user_id` query parameter.

## Important Notes for Developers

- **Password Security**: Currently, `utils.py` uses a simple SHA-256 hash with a static salt for password hashing. If this application is moved to a production environment, this should be upgraded to use a robust algorithm like `bcrypt` or `Argon2`.
- **Database Threading**: The `database.py` implementation uses standard `sqlite3` without complex connection pooling. This is sufficient for low-to-medium load development environments, but you might want to look into async databases (like `aiosqlite` or SQLAlchemy with async drivers) if scaling up.
- **ESP32 Integration**: The `Notification_History` table includes an `esp32_pushed_time` column, preparing the backend to sync notifications directly to vehicle IoT hardware.
