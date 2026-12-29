
const map = L.map("map").setView([22.5726, 88.3639], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let userMarker = null;
let geofenceCircle = null;
let watchId = null;
let currentPosition = null;
let previousInside = null;

const latitudeElement = document.getElementById("latitude");
const longitudeElement = document.getElementById("longitude");
const accuracyElement = document.getElementById("accuracy");
const trackingStatus = document.getElementById("trackingStatus");

function addAlert(message) {
    const alertList = document.getElementById("alertList");

    if (alertList.querySelector("p")) {
        alertList.innerHTML = "";
    }

    const item = document.createElement("div");
    item.className = "alert-item";
    item.textContent = new Date().toLocaleTimeString() + " - " + message;

    alertList.prepend(item);
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;

    const toRadians = value => value * Math.PI / 180;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function updateGeofence(position) {
    if (!geofenceCircle) return;

    const center = geofenceCircle.getLatLng();
    const radius = geofenceCircle.getRadius();

    const distance = calculateDistance(
        center.lat,
        center.lng,
        position.lat,
        position.lng
    );

    const inside = distance <= radius;

    if (previousInside === null) {
        previousInside = inside;
        addAlert(inside
            ? "Device is inside the geofence."
            : "Device is outside the geofence."
        );
    } else if (inside !== previousInside) {
        previousInside = inside;

        addAlert(
            inside
                ? "Device entered the geofence!"
                : "Device exited the geofence!"
        );
    }
}

function updateLocation(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const accuracy = position.coords.accuracy;

    currentPosition = { lat, lng };

    latitudeElement.textContent = lat.toFixed(6);
    longitudeElement.textContent = lng.toFixed(6);
    accuracyElement.textContent = accuracy.toFixed(1) + " m";

    if (!userMarker) {
        userMarker = L.marker([lat, lng]).addTo(map)
            .bindPopup("Current GPS Location");
    } else {
        userMarker.setLatLng([lat, lng]);
    }

    updateGeofence(currentPosition);

    trackingStatus.textContent = "Tracking active";
    map.setView([lat, lng], map.getZoom());
}

function gpsError(error) {
    const messages = {
        1: "Location permission denied.",
        2: "Location unavailable.",
        3: "GPS request timed out."
    };

    trackingStatus.textContent = "Tracking unavailable";
    addAlert(messages[error.code] || "GPS error occurred.");
}

if ("geolocation" in navigator) {
    watchId = navigator.geolocation.watchPosition(
        updateLocation,
        gpsError,
        {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 15000
        }
    );
} else {
    trackingStatus.textContent = "GPS not supported";
    addAlert("Geolocation is not supported by this browser.");
}

document.getElementById("createGeofence").addEventListener("click", () => {
    if (!currentPosition) {
        alert("Waiting for GPS location. Please allow location access.");
        return;
    }

    const radius = Number(document.getElementById("radius").value);

    if (!Number.isFinite(radius) || radius < 10 || radius > 10000) {
        alert("Enter a radius between 10 and 10000 metres.");
        return;
    }

    if (geofenceCircle) {
        map.removeLayer(geofenceCircle);
    }

    geofenceCircle = L.circle(
        [currentPosition.lat, currentPosition.lng],
        {
            radius: radius,
            color: "#38bdf8",
            fillColor: "#0284c7",
            fillOpacity: 0.2
        }
    ).addTo(map);

    previousInside = null;

    map.fitBounds(geofenceCircle.getBounds());

    document.getElementById("geofenceStatus").textContent =
        "Geofence active. Radius: " + radius + " metres.";

    addAlert("New geofence created.");
});

document.getElementById("removeGeofence").addEventListener("click", () => {
    if (geofenceCircle) {
        map.removeLayer(geofenceCircle);
        geofenceCircle = null;
        previousInside = null;

        document.getElementById("geofenceStatus").textContent =
            "No geofence created.";

        addAlert("Geofence removed.");
    }
});
