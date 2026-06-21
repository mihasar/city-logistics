// Shipment.js
// Represents the Shipment entity in the system.

export class Shipment {
  constructor(shipmentId, customer, address, status = 'Planned', destinationLocation = null, customerPhone = '', items = '') {
    this.shipmentId = shipmentId;
    this.customer = customer;
    this.address = address;
    this.status = status; // 'Planned' | 'In Transit' | 'Arrived' | 'Delivered'
    this.destinationLocation = destinationLocation || { lat: 32.0624, lng: 34.7725 }; // Standard Tel Aviv coordinates
    this.customerPhone = customerPhone || '054-1234567';
    this.items = items || 'Furniture';
    this.lastGPSValidation = 'None'; // 'Validated' | 'Failed' | 'None'
    this.podId = null;
    this.updatedAt = new Date().toLocaleTimeString('he-IL');
  }

  // ==========================================
  // US01: GPS Arrival Confirmation
  // ==========================================

  // US01 - Message 3:
  // LogisticsController -> Shipment: getShipmentDestination(shipmentID)
  static getShipmentDestination(shipmentId) {
    const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
    const shipment = shipments.find(s => s.shipmentId === shipmentId);
    return shipment ? shipment.destinationLocation : { lat: 32.0624, lng: 34.7725 };
  }

  // US01 - Message 7:
  // LogisticsController -> Shipment: updateArrivalStatus(shipmentID)
  static updateArrivalStatus(shipmentId) {
    const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
    const shipment = shipments.find(s => s.shipmentId === shipmentId);
    if (shipment) {
      shipment.status = 'Arrived';
      shipment.lastGPSValidation = 'Validated';
      shipment.updatedAt = new Date().toLocaleTimeString('he-IL');
      localStorage.setItem('cl_shipments', JSON.stringify(shipments));
      
      // Keep route stop lists synchronized
      const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
      routes.forEach(route => {
        const stop = route.stops.find(st => st.shipmentId === shipmentId);
        if (stop) {
          stop.status = 'Arrived';
        }
      });
      localStorage.setItem('cl_routes', JSON.stringify(routes));
    }
    return true;
  }

  // ==========================================
  // US03: Digital POD
  // ==========================================

  // US03 - Message 3:
  // LogisticsController -> Shipment: getShipmentDetails(shipmentID)
  static getShipmentDetails(shipmentId) {
    const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
    const shipment = shipments.find(s => s.shipmentId === shipmentId);
    return shipment ? {
      shipmentId: shipment.shipmentId,
      customer: shipment.customer,
      address: shipment.address,
      status: shipment.status,
      items: shipment.items,
      customerPhone: shipment.customerPhone
    } : null;
  }

  // US03 - Message 9:
  // LogisticsController -> Shipment: updateDeliveryStatus(shipmentID)
  static updateDeliveryStatus(shipmentId) {
    const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
    const shipment = shipments.find(s => s.shipmentId === shipmentId);
    const finalPodId = 'POD-77821'; // Centralized demo POD ID
    
    if (shipment) {
      shipment.status = 'Delivered';
      shipment.podId = finalPodId;
      shipment.updatedAt = new Date().toLocaleTimeString('he-IL');
      localStorage.setItem('cl_shipments', JSON.stringify(shipments));

      // Keep route stops synchronized
      const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
      routes.forEach(route => {
        const stop = route.stops.find(st => st.shipmentId === shipmentId);
        if (stop) {
          stop.status = 'Delivered';
        }
      });
      localStorage.setItem('cl_routes', JSON.stringify(routes));
    }
    return true;
  }
}
