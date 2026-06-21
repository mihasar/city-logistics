// RouteStop.js
// Represents the RouteStop entity in the system.

export class RouteStop {
  constructor(stopId, stopNumber, shipmentId, customer, address, eta, status = 'Planned') {
    this.stopId = stopId;
    this.stopNumber = stopNumber;
    this.shipmentId = shipmentId;
    this.customer = customer;
    this.address = address;
    this.eta = eta;
    this.status = status; // 'Planned' | 'In Transit' | 'Arrived' | 'Delivered'
  }

  // ==========================================
  // US21: Route Optimization
  // ==========================================

  // US21 - Message 8:
  // LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)
  static updateStopSequence(optimizedRoute) {
    // Extract and return the sequence list of stops from the optimized route
    return optimizedRoute.stops;
  }
}
