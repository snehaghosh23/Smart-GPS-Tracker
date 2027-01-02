// ========================================
// 1. GET HTML ELEMENTS
// ========================================

const latitudeElement = document.getElementById("latitude");
const longitudeElement = document.getElementById("longitude");
const accuracyElement = document.getElementById("accuracy");
const statusElement = document.getElementById("status");
const updatedTimeElement = document.getElementById("updatedTime");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const checkpointBtn = document.getElementById("checkpointBtn");

const checkpointTable = document.getElementById("checkpointTable");


// ========================================
// 2. GPS VARIABLES
// ========================================

let watchID = null;

let currentGPS = null;

let checkpoints = [];

let autoCheckpointTimer = null;


// ========================================
// 3. INITIALIZE MAP
// ========================================

const map = L.map("map").setView([22.5726, 88.3639], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {

    attribution: "&copy; OpenStreetMap contributors"

}).addTo(map);


let vehicleMarker = null;

let routeLine = null;


// ========================================
// 4. START LIVE GPS TRACKING
// ========================================

function startTracking() {

    if (!navigator.geolocation) {

        statusElement.textContent =
            "GPS is not supported by this browser";

        return;
    }

    if (watchID !== null) {
        return;
    }

    statusElement.textContent = "Getting GPS location...";

    watchID = navigator.geolocation.watchPosition(

        function(position) {

            const latitude = position.coords.latitude;

            const longitude = position.coords.longitude;

            const accuracy = position.coords.accuracy;

            const timestamp = new Date(position.timestamp);

            // Store current GPS information

            currentGPS = {

                latitude: latitude,

                longitude: longitude,

                accuracy: accuracy,

                timestamp: timestamp.toISOString()

            };


            // Display latitude and longitude

            latitudeElement.textContent = latitude.toFixed(6);

            longitudeElement.textContent = longitude.toFixed(6);

            accuracyElement.textContent =
                accuracy.toFixed(2) + " metres";

            updatedTimeElement.textContent =
                timestamp.toLocaleString();

            statusElement.textContent = "Tracking Active";


            // Display location on map

            const location = [latitude, longitude];
            if (routeLine === null) {

    routeLine = L.polyline([], {
        color: "blue",
        weight: 4
    }).addTo(map);

}

routeLine.addLatLng(location);

            if (vehicleMarker === null) {

                vehicleMarker = L.marker(location)
                    .addTo(map)
                    .bindPopup("Current Vehicle Location");

            } else {

                vehicleMarker.setLatLng(location);

            }

            map.setView(location, 16);

            checkpointBtn.disabled = false;
            document.getElementById("autoBtn").disabled = false;

        },

        function(error) {

            let message = "GPS Error";

            switch (error.code) {

                case error.PERMISSION_DENIED:
                    message = "Location permission denied";
                    break;

                case error.POSITION_UNAVAILABLE:
                    message = "Location information unavailable";
                    break;

                case error.TIMEOUT:
                    message = "GPS request timed out";
                    break;

            }

            statusElement.textContent = message;

        },

        {

            enableHighAccuracy: true,

            maximumAge: 0,

            timeout: 15000

        }

    );

    startBtn.disabled = true;

    stopBtn.disabled = false;

}


// ========================================
// 5. STOP GPS TRACKING
// ========================================

function stopTracking() {
    // Stop automatic checkpoints()
    stopAutoCheckpoints();

    if (watchID !== null) {

        navigator.geolocation.clearWatch(watchID);

        watchID = null;

    }

    statusElement.textContent = "Tracking Stopped";

    startBtn.disabled = false;

    stopBtn.disabled = true;

    checkpointBtn.disabled = true;

}


// ========================================
// 6. SAVE GPS CHECKPOINT
// ========================================

function saveCheckpoint() {

    if (currentGPS === null) {

        alert("GPS location is not available!");

        return;

    }

    const checkpoint = {

        checkpoint_id: checkpoints.length + 1,

        vehicle_id: "BUS-01",

        latitude: currentGPS.latitude,

        longitude: currentGPS.longitude,

        accuracy: currentGPS.accuracy,

        timestamp: new Date().toISOString()

    };


    // Add checkpoint to array

    checkpoints.push(checkpoint);


    // Display checkpoint in table

    displayCheckpoint(checkpoint);


    console.log("GPS Checkpoint:", checkpoint);

}


// ========================================
// 7. DISPLAY GPS CHECKPOINT
// ========================================

function displayCheckpoint(checkpoint) {

    const row = document.createElement("tr");

    const dateTime = new Date(checkpoint.timestamp);

    row.innerHTML = `

        <td>${checkpoint.checkpoint_id}</td>

        <td>${checkpoint.latitude.toFixed(6)}</td>

        <td>${checkpoint.longitude.toFixed(6)}</td>

        <td>${checkpoint.accuracy.toFixed(2)} m</td>

        <td>${dateTime.toLocaleString()}</td>

    `;

    checkpointTable.appendChild(row);

}
function startAutoCheckpoints() {

    if (currentGPS === null) {

        alert("GPS location not available");

        return;

    }

    if (autoCheckpointTimer !== null) {
        return;
    }

    autoCheckpointTimer = setInterval(function() {

        if (currentGPS !== null) {

            saveCheckpoint();

        }

    }, 10000);

    document.getElementById("autoBtn").disabled = true;

    document.getElementById("stopAutoBtn").disabled = false;

}
function stopAutoCheckpoints() {

    clearInterval(autoCheckpointTimer);

    autoCheckpointTimer = null;

    document.getElementById("autoBtn").disabled = false;

    document.getElementById("stopAutoBtn").disabled = true;

}
function getGPSCheckpoints() {
    return checkpoints.map(checkpoint => ({
        ...checkpoint
    }));
}
function getGPSCheckpoints() {
    return checkpoints.map(checkpoint => ({
        ...checkpoint
    }));
}

// ADD THE NEW FUNCTION HERE
function exportGPSData() {
    if (checkpoints.length === 0) {
        alert("No GPS checkpoints available!");
        return;
    }

    const data = JSON.stringify(checkpoints, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "gps_checkpoints.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    alert("GPS data exported successfully!");
}

// ========================================
// 8. BUTTON EVENTS
// ========================================

startBtn.addEventListener("click", startTracking);

stopBtn.addEventListener("click", stopTracking);

checkpointBtn.addEventListener("click", saveCheckpoint);
document.getElementById("autoBtn")
.addEventListener("click", startAutoCheckpoints);

document.getElementById("stopAutoBtn")
.addEventListener("click", stopAutoCheckpoints);
document.getElementById("exportBtn")
.addEventListener("click", exportGPSData);
