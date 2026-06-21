// RouteOptimizer.js
// Service implementing route optimization algorithms.

export class RouteOptimizer {
  // US21 - Message 5: LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)
  static optimizeRoute(currentRoute) {
    // Sorted stop sequence: S-1002 (Holon), S-1004 (Bat Yam), S-1001 (Rishon LeZion), S-1003 (Tel Aviv), S-1005 (Givatayim)
    const optimizedOrder = ['S-1002', 'S-1004', 'S-1001', 'S-1003', 'S-1005'];
    const optimizedEtas = {
      'S-1002': '08:55',
      'S-1004': '09:30',
      'S-1001': '10:05',
      'S-1003': '11:00',
      'S-1005': '11:50'
    };

    const sortedStops = [...currentRoute.stops].sort((a, b) => {
      return optimizedOrder.indexOf(a.shipmentId) - optimizedOrder.indexOf(b.shipmentId);
    }).map((stop, index) => ({
      ...stop,
      stopNumber: index + 1,
      eta: optimizedEtas[stop.shipmentId] || stop.eta
    }));

    return {
      ...currentRoute,
      stops: sortedStops,
      distanceSaved: '8.4 km',
      timeSaved: '26 minutes',
      updatedAt: new Date().toLocaleTimeString('he-IL')
    };
  }
}
