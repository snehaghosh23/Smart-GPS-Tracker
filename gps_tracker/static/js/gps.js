// ==================================
// MEMBER 1 - GPS TRACKING MODULE
// Feature 1: Live GPS Tracking
// Feature 9: GPS Checkpoints
// ==================================

let watchId = null;

let checkpoints = [];

// Start GPS tracking
function startTracking(onLocationUpdate) {

    if (!navigator.geolocation) {
        alert("GPS is not supported by this browser.");
        return;
    }

    if (watchId !== null) {
        console.log("GPS tracking is already running.");
        return;
    }

    console.log("GPS tracking started...");

    watchId = navigator.geolocation.watchPosition(

        function(position) {

            // Collect GPS information
            const gpsData = {

                latitude: position.coords.latitude,

                longitude: position.coords.longitude,

                accuracy: position.coords.accuracy,

                timestamp: new Date(
                    position.timestamp
                ).toISOString()

            };

            // Save GPS checkpoint in memory
            checkpoints.push(gpsData);

            // Send data to dashboard
            if (onLocationUpdate) {
                onLocationUpdate(gpsData);
            }

            console.log("GPS Data:", gpsData);

        },

        function(error) {

            console.error("GPS Error:", error.message);

            alert("GPS Error: " + error.message);

        },

        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 15000
        }

    );
}

// Stop GPS tracking
function stopTracking() {

    if (watchId !== null) {

        navigator.geolocation.clearWatch(watchId);

        watchId = null;

        console.log("GPS tracking stopped.");

    }
}

// Get all GPS checkpoints
function getCheckpoints() {

    return checkpoints;

}

// Clear GPS checkpoints
function clearCheckpoints() {

    checkpoints = [];

}

// Export functions for other project files
export {
    startTracking,
    stopTracking,
    getCheckpoints,
    clearCheckpoints
};
