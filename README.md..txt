# WeatherAI Pro

## Overview

WeatherAI Pro is a full-stack weather analytics platform built using FastAPI, React, MySQL, and OpenWeatherMap APIs.

The application allows users to:

* Search weather by city
* Search weather by geographic coordinates
* Use current location to fetch weather data
* Store and manage weather queries
* View weather history
* Generate forecast results
* Export weather data as CSV and JSON
* Visualize weather information on maps and charts

This project was developed as part of the PM Accelerator AI Engineer Assessment to demonstrate backend engineering, API integration, database management, frontend development, and cloud-ready architecture.

---

## Features

### Weather Search

* Search weather by city name
* Search weather using latitude and longitude
* Fetch weather using browser location

### Weather History

* View all previous searches
* Update labels for saved searches
* Delete weather queries

### Forecasting

* Retrieve weather forecast information
* Store forecast results in database

### Export

* Export weather data as CSV
* Export weather data as JSON

### Visualization

* Interactive dashboard
* Weather cards
* Forecast charts
* Climate charts
* Map integration

---

## Tech Stack

### Backend

* FastAPI
* SQLAlchemy
* MySQL
* Pydantic
* Uvicorn

### Frontend

* React
* Vite
* Tailwind CSS
* Axios
* React Router
* Plotly

### APIs

* OpenWeatherMap API

---

## Project Structure

weatherai-pro/

├── backend/

├── frontend/

├── docs/

├── sql/

└── README.md

---

## Database Design

Tables:

1. weather_queries
2. weather_records
3. forecast_results
4. exports

---

## API Endpoints

### Weather

POST /api/weather/search/city

POST /api/weather/search/coordinates

POST /api/weather/search/current-location

GET /api/weather

GET /api/weather/{query_id}

PUT /api/weather/{query_id}

DELETE /api/weather/{query_id}

### Forecast

POST /api/forecast/{query_id}

GET /api/forecast/{query_id}

### Export

GET /api/export/{query_id}/csv

GET /api/export/{query_id}/json

### Utility

GET /api/health

---

## Installation

### Backend

```bash
cd backend

pip install -r requirements.txt

python -m uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Environment Variables

Create a .env file:

```env
MYSQL_USER=weatherai
MYSQL_PASSWORD=your_password
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=weatherai

OPENWEATHER_API_KEY=your_api_key
```

---

## PM Accelerator Mission

[Insert PM Accelerator Mission Statement Here]

---

## Future Improvements

* AI-based weather forecasting
* Machine Learning trend analysis
* Advanced anomaly detection
* Real-time weather alerts
* Multi-city comparison
* Cloud deployment

---

## Author
Vansh Parikh
BE Computer Engineering
AI Engineer Candidate
GitHub: https://github.com/VanshParikh
