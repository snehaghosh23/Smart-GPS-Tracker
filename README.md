# Smart GPS Tracker

## Project Overview

Vehicle owners and small fleet operators need a convenient way to monitor vehicle locations, review journeys, and understand travel distance. Many tracking systems depend on continuous internet connectivity to send location information to a remote server. When a vehicle travels through an area with weak or no network coverage, live updates may stop and journey information may be delayed or incomplete. There is also a need to maintain trip history, calculate distance, prepare daily, weekly, and monthly reports, review previous routes, and identify when a vehicle enters or leaves a defined geographical area. Incorrect or suspicious GPS readings can affect tracking reliability. This project addresses these needs through an offline-first application that stores location records locally and synchronizes them when connectivity becomes available.

## Objectives

- Collect vehicle location coordinates (latitude and longitude) using a GPS-enabled device.
- Store GPS records locally when an internet connection is unavailable.
- Synchronize pending offline records with the server after connectivity is restored.
- Maintain trip history with timestamps and vehicle identification.
- Calculate approximate trip distance from recorded GPS coordinates.
- Generate daily, weekly, and monthly travel summaries.
- Provide basic route playback using previously recorded GPS checkpoints.
- Provide geofencing to identify whether a vehicle is inside or outside a configured area.
- Keep the dashboard interface accessible offline after its files have been cached.

## Features

- Real-time GPS location tracking.
- Display of latitude, longitude, and location accuracy.
- Interactive map using OpenStreetMap.
- Geofence creation with a customizable radius.
- Alerts when entering or leaving a geofenced area.
- Responsive web-based dashboard.
  
## Technologies Used

- Python
- Flask
- HTML
- CSS
- JavaScript
- Leaflet.js
- OpenStreetMap
- Browser Geolocation API

## How It Works

The application obtains the user's location through the browser's Geolocation API. The coordinates are displayed on the dashboard and represented on an interactive map. Users can create a geofence by specifying a radius. The application checks the user's location against the geofence and generates alerts when its boundary is crossed.

## Team Members

Member:Responsibility

Member 1: Esha De

GPS source code and GPS testing.

Member 2: Sharannya Das

Offline storage source code and offline testing

Member 3: Ankur Ghosh

Database design, Flask API and database

Member 4: Nahali Ghoshal

Distance, reports and route playback

Member 5: Sneha Ghosh

Frontend Development and Geofencing
