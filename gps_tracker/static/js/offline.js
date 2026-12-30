
const DB_NAME = "SmartGPSTrackerDB";
const DB_VERSION = 1;
const STORE_NAME = "gpsRecords";

let db;

// Open or create IndexedDB database
function openGPSDatabase() {
    return new Promise((resolve, reject) => {
        if (db) {
            resolve(db);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME, {
                    keyPath: "id",
                    autoIncrement: true
                });
            }
        };

        request.onsuccess = () => {
            db = request.result;

            db.onversionchange = () => {
                db.close();
                db = null;
            };

            console.log("GPS database opened successfully");
            resolve(db);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// Notify dashboard when GPS records change
function notifyGPSRecordsUpdated() {
    window.dispatchEvent(
        new CustomEvent("gps-records-updated")
    );
}

// Save a GPS record
async function saveGPSRecord(record) {
    if (
        !record ||
        !Number.isFinite(Number(record.latitude)) ||
        !Number.isFinite(Number(record.longitude))
    ) {
        throw new Error("Invalid GPS coordinates");
    }

    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);

    if (
        latitude < -90 || latitude > 90 ||
        longitude < -180 || longitude > 180
    ) {
        throw new Error("GPS coordinates are out of range");
    }

    const database = db || await openGPSDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            [STORE_NAME], "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        const gpsData = {
            latitude,
            longitude,
            timestamp: record.timestamp || new Date().toISOString(),
            synced: false
        };

        let recordId;

        const request = store.add(gpsData);

        request.onsuccess = () => {
            recordId = request.result;
        };

        transaction.oncomplete = () => {
            console.log("GPS record saved:", recordId);

            notifyGPSRecordsUpdated();

            resolve(recordId);
        };

        transaction.onerror = () => {
            reject(transaction.error);
        };

        transaction.onabort = () => {
            reject(
                transaction.error ||
                new Error("Transaction aborted")
            );
        };
    });
}

// Retrieve all saved GPS records
async function getGPSRecords() {
    const database = db || await openGPSDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            [STORE_NAME], "readonly"
        );

        const request = transaction
            .objectStore(STORE_NAME)
            .getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Retrieve records waiting for synchronization
async function getPendingGPSRecords() {
    const records = await getGPSRecords();

    return records.filter(record => !record.synced);
}

// Count all stored GPS records
async function getGPSRecordCount() {
    const records = await getGPSRecords();

    return records.length;
}

// Count records waiting for synchronization
async function getPendingGPSRecordCount() {
    const records = await getPendingGPSRecords();

    return records.length;
}

// Mark successfully synchronized records
async function markGPSRecordsSynced(recordIds) {
    if (!Array.isArray(recordIds)) {
        throw new Error("Record IDs must be an array");
    }

    const database = db || await openGPSDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            [STORE_NAME], "readwrite"
        );

        const store = transaction.objectStore(STORE_NAME);

        for (const id of recordIds) {
            const request = store.get(id);

            request.onsuccess = () => {
                const record = request.result;

                if (record) {
                    record.synced = true;
                    record.syncedAt = new Date().toISOString();

                    store.put(record);
                }
            };
        }

        transaction.oncomplete = () => {
            console.log("Synchronization status updated");

            notifyGPSRecordsUpdated();

            resolve();
        };

        transaction.onerror = () => {
            reject(transaction.error);
        };

        transaction.onabort = () => {
            reject(
                transaction.error ||
                new Error("Transaction aborted")
            );
        };
    });
}

// Check internet connection
function checkConnection() {
    return navigator.onLine;
}

// Listen for internet connection changes
window.addEventListener("online", () => {
    console.log("Internet connection restored");

    window.dispatchEvent(
        new CustomEvent("gps-connection-change", {
            detail: { online: true }
        })
    );
});

window.addEventListener("offline", () => {
    console.log("Internet connection lost");

    window.dispatchEvent(
        new CustomEvent("gps-connection-change", {
            detail: { online: false }
        })
    );
});

// Make functions available to other project files
window.GPSOffline = {
    openGPSDatabase,
    saveGPSRecord,
    getGPSRecords,
    getPendingGPSRecords,
    getGPSRecordCount,
    getPendingGPSRecordCount,
    markGPSRecordsSynced,
    checkConnection
};

// Initialize database
openGPSDatabase().catch(error => {
    console.error(
        "Database initialization failed:",
        error
    );
});
