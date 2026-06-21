// DeliveryRoute.js
// Represents the DeliveryRoute entity in the system.

export class DeliveryRoute {
  constructor(routeId, driverName, vehicle, status = 'Planned', totalStops = 5, stops = []) {
    this.routeId = routeId;
    this.driverName = driverName;
    this.vehicle = vehicle;
    this.status = status; // 'Planned' | 'In Transit' | 'Completed'
    this.totalStops = totalStops;
    this.stops = stops; // Array of RouteStop
    this.distanceSaved = '0 km';
    this.timeSaved = '0 minutes';
    this.updatedAt = new Date().toLocaleTimeString('he-IL');
  }

  // ==========================================
  // US21: Route Optimization
  // ==========================================

  // US21 - Message 3:
  // LogisticsController -> DeliveryRoute: getCurrentRoute(driverID)
  static getCurrentRoute(driverId) {
    const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
    return routes.find(r => r.driverName === driverId || r.driverName.includes(driverId)) || routes[0];
  }

  // US21 - Message 7:
  // LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)
  static updateOptimizedRoute(optimizedRoute) {
    const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
    const index = routes.findIndex(r => r.routeId === optimizedRoute.routeId);
    
    // Create updated route state
    const route = routes[index] || optimizedRoute;
    route.stops = [...optimizedRoute.stops];
    route.distanceSaved = '8.4 km';
    route.timeSaved = '26 minutes';
    route.status = 'In Transit'; // Change status to in-transit after optimizing
    route.updatedAt = new Date().toLocaleTimeString('he-IL');
    
    if (index > -1) {
      routes[index] = route;
    } else {
      routes.push(route);
    }
    
    localStorage.setItem('cl_routes', JSON.stringify(routes));
    return route;
  }
}
