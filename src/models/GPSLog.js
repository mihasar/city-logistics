// GPSLog.js
// Represents the GPSLog entity in the system.

export class GPSLog {
  constructor(logId, shipmentId, driverLocation, destinationLocation, proximityMeters, timestamp, status) {
    this.logId = logId;
    this.shipmentId = shipmentId;
    this.driverLocation = driverLocation;
    this.destinationLocation = destinationLocation;
    this.proximityMeters = proximityMeters;
    this.timestamp = timestamp;
    this.status = status; // 'Validated' | 'Failed'
  }

  // ==========================================
  // US01: GPS Arrival Confirmation
  // ==========================================

  // US01 - Message 5:
  // LogisticsController -> GPSLog: validateProximity(shipmentID, driverLocation, destinationLocation)
  static validateProximity(shipmentId, driverLocation, destinationLocation) {
    // driverLocation.isValid flag tells us if we simulate inside (37m) or outside (1200m) range
    const proximityMeters = driverLocation.isValid ? 37 : 1200;
    const status = proximityMeters <= 100 ? 'Validated' : 'Failed';
    
    return {
      proximityMeters,
      status,
      timestamp: new Date().toLocaleTimeString('he-IL')
    };
  }
}
