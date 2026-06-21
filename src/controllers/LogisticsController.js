// LogisticsController.js
// Controller coordinating routes, shipments, GPS validation, and POD document generation.

import { repository } from '../data/repositories';
import { DeliveryRoute } from '../models/DeliveryRoute';
import { RouteStop } from '../models/RouteStop';
import { RouteOptimizer } from '../services/RouteOptimizer';
import { Shipment } from '../models/Shipment';
import { GPSLog } from '../models/GPSLog';
import { PODReport } from '../models/PODReport';

export class LogisticsController {
  
  // ==========================================
  // US21: Route Optimization
  // ==========================================
  
  // US21 - Message 2:
  // DeliveryAppUI -> LogisticsController: requestOptimizedRoute(driverID)
  static requestOptimizedRoute(driverId) {
    repository.addExecutionTrace('DeliveryAppUI -> LogisticsController: requestOptimizedRoute("' + driverId + '")', { driverId });
    
    // US21 - Message 3:
    // LogisticsController -> DeliveryRoute: getCurrentRoute(driverID)
    const currentRoute = DeliveryRoute.getCurrentRoute(driverId);
    repository.addExecutionTrace('LogisticsController -> DeliveryRoute: getCurrentRoute("' + driverId + '")', currentRoute);

    // US21 - Message 5:
    // LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)
    const optimizedRoute = RouteOptimizer.optimizeRoute(currentRoute);
    repository.addExecutionTrace('LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)', optimizedRoute);

    // US21 - Message 7:
    // LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)
    const updatedRoute = DeliveryRoute.updateOptimizedRoute(optimizedRoute);
    repository.addExecutionTrace('LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)', updatedRoute);

    // US21 - Message 8:
    // LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)
    const updatedStops = RouteStop.updateStopSequence(updatedRoute);
    repository.addExecutionTrace('LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)', updatedStops);

    // Write to Evidence Log
    repository.addEvidenceLog('Route optimized', `Route ${updatedRoute.routeId} optimized. Saved 8.4 km and 26 minutes.`);

    // US21 - Message 9:
    // LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
    repository.addExecutionTrace('LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)', updatedRoute);
    
    // Dispatch update event
    window.dispatchEvent(new CustomEvent('database-updated'));
    return updatedRoute;
  }

  // ==========================================
  // US01: GPS Arrival Confirmation
  // ==========================================

  // US01 - Message 2:
  // DeliveryAppUI -> LogisticsController: requestArrivalConfirmation(shipmentID, driverLocation)
  static requestArrivalConfirmation(shipmentId, driverLocation) {
    repository.addExecutionTrace(`DeliveryAppUI -> LogisticsController: requestArrivalConfirmation("${shipmentId}", driverLocation)`, { shipmentId, driverLocation });

    const shipments = repository.getShipments();
    const shipmentExists = shipments.some(s => s.shipmentId === shipmentId);
    
    if (!shipmentExists) {
      repository.addExecutionTrace('LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)', { error: 'Shipment not found' });
      return { success: false, error: 'Shipment not found' };
    }

    // US01 - Message 3:
    // LogisticsController -> Shipment: getShipmentDestination(shipmentID)
    const destinationLocation = Shipment.getShipmentDestination(shipmentId);
    repository.addExecutionTrace(`LogisticsController -> Shipment: getShipmentDestination("${shipmentId}")`, destinationLocation);

    // US01 - Message 5:
    // LogisticsController -> GPSLog: validateProximity(shipmentID, driverLocation, destinationLocation)
    const proximityResult = GPSLog.validateProximity(shipmentId, driverLocation, destinationLocation);
    repository.addExecutionTrace(`LogisticsController -> GPSLog: validateProximity("${shipmentId}", location, destination)`, proximityResult);

    if (proximityResult.status === 'Validated') {
      // US01 - Message 7:
      // LogisticsController -> Shipment: updateArrivalStatus(shipmentID)
      Shipment.updateArrivalStatus(shipmentId);
      repository.addExecutionTrace(`LogisticsController -> Shipment: updateArrivalStatus("${shipmentId}")`, { shipmentId, status: 'Arrived' });
      
      const updatedShipments = repository.getShipments();
      const updatedShipment = updatedShipments.find(s => s.shipmentId === shipmentId);

      // Write to Evidence Log
      repository.addEvidenceLog('Arrival confirmed', `Shipment ${shipmentId} arrived at ${updatedShipment.address}. GPS verified: ${proximityResult.proximityMeters}m from destination.`);

      // US01 - Message 9:
      // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success)
      repository.addExecutionTrace(`LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success)`, { success: true });
      
      // Dispatch update event
      window.dispatchEvent(new CustomEvent('database-updated'));
      return { success: true, proximityResult };
    } else {
      // US01 - Message 7a:
      // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)
      repository.addExecutionTrace(`LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)`, { success: false, reason: 'Outside proximity range' });
      return { success: false, proximityResult, error: 'Arrival cannot be confirmed. Driver is outside the allowed location range.' };
    }
  }

  // ==========================================
  // US03: Digital POD
  // ==========================================

  // US03 - Message 2:
  // DeliveryAppUI -> LogisticsController: captureDigitalPOD(shipmentID, receivedBy, signatureImageURL)
  static captureDigitalPOD(shipmentId, receivedBy, signatureImageURL) {
    repository.addExecutionTrace(`DeliveryAppUI -> LogisticsController: captureDigitalPOD("${shipmentId}", "${receivedBy}", [signature])`, { shipmentId, receivedBy });

    // US03 - Message 3:
    // LogisticsController -> Shipment: getShipmentDetails(shipmentID)
    const shipmentDetails = Shipment.getShipmentDetails(shipmentId);
    
    if (!shipmentDetails) {
      repository.addExecutionTrace('LogisticsController -> DeliveryAppUI: displayPODSuccess(failed)', { error: 'Shipment not found' });
      return { success: false, error: 'Shipment not found' };
    }
    
    repository.addExecutionTrace(`LogisticsController -> Shipment: getShipmentDetails("${shipmentId}")`, shipmentDetails);

    // Prepare container for PODReport
    const podId = 'POD-77821'; // Centralized demo POD ID
    const podReport = new PODReport(podId, shipmentId);

    // US03 - Message 5:
    // LogisticsController -> PODReport: confirmReceiver(receivedBy)
    podReport.confirmReceiver(receivedBy);
    repository.addExecutionTrace(`LogisticsController -> PODReport: confirmReceiver("${receivedBy}")`, { receiverName: podReport.receiverName });

    // US03 - Message 6:
    // LogisticsController -> PODReport: saveSignature(signatureImageURL)
    podReport.saveSignature(signatureImageURL);
    repository.addExecutionTrace(`LogisticsController -> PODReport: saveSignature([signature])`, { signatureImageURL: '[Saved]' });

    // US03 - Message 7:
    // LogisticsController -> PODReport: generatePODDocument()
    const podDocument = podReport.generatePODDocument();
    repository.addExecutionTrace(`LogisticsController -> PODReport: generatePODDocument()`, podDocument);

    // Save report to repository
    const reports = repository.getPODReports();
    const existingIndex = reports.findIndex(r => r.podId === podId);
    if (existingIndex > -1) {
      reports[existingIndex] = podDocument;
    } else {
      reports.push(podDocument);
    }
    repository.savePODReports(reports);

    // US03 - Message 9:
    // LogisticsController -> Shipment: updateDeliveryStatus(shipmentID)
    Shipment.updateDeliveryStatus(shipmentId);
    repository.addExecutionTrace(`LogisticsController -> Shipment: updateDeliveryStatus("${shipmentId}")`, { shipmentId, status: 'Delivered', podId });

    // Write to Evidence Logs
    repository.addEvidenceLog('POD generated', `Digital POD ${podId} generated. Receiver: ${receivedBy}.`);
    repository.addEvidenceLog('Shipment marked delivered', `Shipment ${shipmentId} status updated to DELIVERED.`);

    // US03 - Message 11:
    // LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
    repository.addExecutionTrace(`LogisticsController -> DeliveryAppUI: displayPODSuccess("${podId}")`, { podId });
    
    // Dispatch update event
    window.dispatchEvent(new CustomEvent('database-updated'));
    return { success: true, podId, podReport: podDocument };
  }
}
