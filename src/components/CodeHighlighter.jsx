// CodeHighlighter.jsx
import React from 'react';

const CODE_DATABASE = {
  // US21
  'DeliveryAppUI.requestOptimizedRoute': {
    file: 'src/pages/RouteOptimization.jsx',
    code: `// RouteOptimization.jsx (DeliveryAppUI)
// US21 - Message 1: Driver -> DeliveryAppUI: requestOptimizedRoute(driverID)
const requestOptimizedRoute = (driverId) => {
  // US21 - Message 2: DeliveryAppUI -> LogisticsController: requestOptimizedRoute(driverID)
  const optimized = LogisticsController.requestOptimizedRoute(driverId);
  // US21 - Message 9: LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
  displayOptimizedRoute(optimized);
};

// US21 - Message 9: LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
const displayOptimizedRoute = (optimized) => {
  setOptimizedRoute(optimized);
  setIsOptimized(true);
  setTimestamp(optimized.updatedAt);
  // US21 - Message 10: DeliveryAppUI -> Driver: showOptimizedRoute()
  showOptimizedRoute();
};

// US21 - Message 10: DeliveryAppUI -> Driver: showOptimizedRoute()
const showOptimizedRoute = () => {
  setTraceLogs(repository.getExecutionTrace().slice(-7));
};`
  },
  'LogisticsController.requestOptimizedRoute': {
    file: 'src/controllers/LogisticsController.js',
    code: `// LogisticsController.js
// US21 - Message 2: DeliveryAppUI -> LogisticsController: requestOptimizedRoute(driverID)

static requestOptimizedRoute(driverId) {
  repository.addExecutionTrace('DeliveryAppUI -> LogisticsController: requestOptimizedRoute("' + driverId + '")', { driverId });
  
  // US21 - Message 3: LogisticsController -> DeliveryRoute: getCurrentRoute(driverID)
  const currentRoute = DeliveryRoute.getCurrentRoute(driverId);
  repository.addExecutionTrace('LogisticsController -> DeliveryRoute: getCurrentRoute("' + driverId + '")', currentRoute);

  // US21 - Message 5: LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)
  const optimizedRoute = RouteOptimizer.optimizeRoute(currentRoute);
  repository.addExecutionTrace('LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)', optimizedRoute);

  // US21 - Message 7: LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)
  const updatedRoute = DeliveryRoute.updateOptimizedRoute(optimizedRoute);
  repository.addExecutionTrace('LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)', updatedRoute);

  // US21 - Message 8: LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)
  const updatedStops = RouteStop.updateStopSequence(updatedRoute);
  repository.addExecutionTrace('LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)', updatedStops);

  // Write to Evidence Log
  repository.addEvidenceLog('Route optimized', \`Route \${updatedRoute.routeId} optimized. Saved 8.4 km and 26 minutes.\`);

  // US21 - Message 9: LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
  repository.addExecutionTrace('LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)', updatedRoute);
  
  window.dispatchEvent(new CustomEvent('database-updated'));
  return updatedRoute;
}`
  },
  'DeliveryRoute.getCurrentRoute': {
    file: 'src/models/DeliveryRoute.js',
    code: `// DeliveryRoute.js
// US21 - Message 3: LogisticsController -> DeliveryRoute: getCurrentRoute(driverID)

static getCurrentRoute(driverId) {
  const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
  return routes.find(r => r.driverName === driverId || r.driverName.includes(driverId)) || routes[0];
}`
  },
  'RouteOptimizer.optimizeRoute': {
    file: 'src/services/RouteOptimizer.js',
    code: `// RouteOptimizer.js
// US21 - Message 5: LogisticsController -> RouteOptimizer: optimizeRoute(currentRoute)

static optimizeRoute(currentRoute) {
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
}`
  },
  'DeliveryRoute.updateOptimizedRoute': {
    file: 'src/models/DeliveryRoute.js',
    code: `// DeliveryRoute.js
// US21 - Message 7: LogisticsController -> DeliveryRoute: updateOptimizedRoute(optimizedRoute)

static updateOptimizedRoute(optimizedRoute) {
  const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
  const index = routes.findIndex(r => r.routeId === optimizedRoute.routeId);
  
  const route = routes[index] || optimizedRoute;
  route.stops = [...optimizedRoute.stops];
  route.distanceSaved = '8.4 km';
  route.timeSaved = '26 minutes';
  route.status = 'In Transit';
  route.updatedAt = new Date().toLocaleTimeString('he-IL');
  
  if (index > -1) {
    routes[index] = route;
  } else {
    routes.push(route);
  }
  
  localStorage.setItem('cl_routes', JSON.stringify(routes));
  return route;
}`
  },
  'RouteStop.updateStopSequence': {
    file: 'src/models/RouteStop.js',
    code: `// RouteStop.js
// US21 - Message 8: LogisticsController -> RouteStop: updateStopSequence(optimizedRoute)

static updateStopSequence(optimizedRoute) {
  // Extract and return the sequence list of stops from the optimized route
  return optimizedRoute.stops;
}`
  },

  // US01
  'DeliveryAppUI.confirmArrival': {
    file: 'src/pages/GPSArrival.jsx',
    code: `// GPSArrival.jsx (DeliveryAppUI)
// US01 - Message 1: Driver -> DeliveryAppUI: confirmArrival(shipmentID)
const confirmArrival = (shipmentId) => {
  const driverLocation = {
    lat: simulationMode === 'valid' ? 32.0621 : 32.0950,
    lng: simulationMode === 'valid' ? 34.7722 : 34.8210,
    isValid: simulationMode === 'valid'
  };
  // US01 - Message 2: DeliveryAppUI -> LogisticsController: requestArrivalConfirmation(...)
  const result = LogisticsController.requestArrivalConfirmation(shipmentId, driverLocation);
  if (result.success) {
    // US01 - Message 9: LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success)
    displayArrivalConfirmation(true, result.proximityResult);
  } else {
    // US01 - Message 9: LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)
    displayArrivalConfirmation(false, result.proximityResult, result.error);
  }
};

// US01 - Message 9: LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success/failed)
const displayArrivalConfirmation = (success, proximityResult, error = '') => {
  setValidationResult(proximityResult);
  if (success) {
    // US01 - Message 10: DeliveryAppUI -> Driver: showArrivalConfirmed()
    showArrivalConfirmed();
  } else {
    // US01 - Message 10 (Alt): DeliveryAppUI -> Driver: showLocationError()
    showLocationError(error);
  }
};

// US01 - Message 10: DeliveryAppUI -> Driver: showArrivalConfirmed()
const showArrivalConfirmed = () => {
  setSuccessMsg('Arrival confirmed successfully. Shipment status updated to ARRIVED.');
  const shipments = repository.getShipments();
  setShipment(shipments.find(s => s.shipmentId === shipment.shipmentId));
};

// US01 - Message 10 (Alt): DeliveryAppUI -> Driver: showLocationError()
const showLocationError = (error) => {
  setErrorMsg(error);
};`
  },
  'LogisticsController.requestArrivalConfirmation': {
    file: 'src/controllers/LogisticsController.js',
    code: `// LogisticsController.js
// US01 - Message 2: DeliveryAppUI -> LogisticsController: requestArrivalConfirmation(...)

static requestArrivalConfirmation(shipmentId, driverLocation) {
  repository.addExecutionTrace('DeliveryAppUI -> LogisticsController: requestArrivalConfirmation...', { shipmentId });
  const shipments = repository.getShipments();
  const shipmentExists = shipments.some(s => s.shipmentId === shipmentId);

  // US01 - Message 3: LogisticsController -> Shipment: getShipmentDestination(shipmentID)
  const destinationLocation = Shipment.getShipmentDestination(shipmentId);

  // US01 - Message 5: LogisticsController -> GPSLog: validateProximity(shipmentID, driverLocation, destinationLocation)
  const proximityResult = GPSLog.validateProximity(shipmentId, driverLocation, destinationLocation);

  if (proximityResult.status === 'Validated') {
    // US01 - Message 7: LogisticsController -> Shipment: updateArrivalStatus(shipmentID)
    Shipment.updateArrivalStatus(shipmentId);
    
    // Evidence Log & trace updates
    repository.addEvidenceLog('Arrival confirmed', \`Shipment \${shipmentId} arrived...\`);
    return { success: true, proximityResult };
  } else {
    // US01 - Message 7a: displayArrivalConfirmation(failed)
    return { success: false, proximityResult, error: 'Driver is outside the allowed location range.' };
  }
}`
  },
  'Shipment.getShipmentDestination': {
    file: 'src/models/Shipment.js',
    code: `// Shipment.js
// US01 - Message 3: LogisticsController -> Shipment: getShipmentDestination(shipmentID)

static getShipmentDestination(shipmentId) {
  const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
  const shipment = shipments.find(s => s.shipmentId === shipmentId);
  return shipment ? shipment.destinationLocation : { lat: 32.0624, lng: 34.7725 };
}`
  },
  'GPSLog.validateProximity': {
    file: 'src/models/GPSLog.js',
    code: `// GPSLog.js
// US01 - Message 5: LogisticsController -> GPSLog: validateProximity(shipmentID, driverLocation, destinationLocation)

static validateProximity(shipmentId, driverLocation, destinationLocation) {
  // driverLocation.isValid flag tells us if we simulate inside (37m) or outside (1200m) range
  const proximityMeters = driverLocation.isValid ? 37 : 1200;
  const status = proximityMeters <= 100 ? 'Validated' : 'Failed';
  
  return {
    proximityMeters,
    status,
    timestamp: new Date().toLocaleTimeString('he-IL')
  };
}`
  },
  'Shipment.updateArrivalStatus': {
    file: 'src/models/Shipment.js',
    code: `// Shipment.js
// US01 - Message 7: LogisticsController -> Shipment: updateArrivalStatus(shipmentID)

static updateArrivalStatus(shipmentId) {
  const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
  const shipment = shipments.find(s => s.shipmentId === shipmentId);
  if (shipment) {
    shipment.status = 'Arrived';
    shipment.lastGPSValidation = 'Validated';
    shipment.updatedAt = new Date().toLocaleTimeString('he-IL');
    localStorage.setItem('cl_shipments', JSON.stringify(shipments));
    
    // Keep route stops synchronized
    const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
    routes.forEach(route => {
      const stop = route.stops.find(st => st.shipmentId === shipmentId);
      if (stop) stop.status = 'Arrived';
    });
    localStorage.setItem('cl_routes', JSON.stringify(routes));
  }
  return true;
}`
  },

  // US03
  'DeliveryAppUI.submitPOD': {
    file: 'src/pages/DigitalPOD.jsx',
    code: `// DigitalPOD.jsx (DeliveryAppUI)
// US03 - Message 1: Driver -> DeliveryAppUI: submitPOD(shipmentID, receivedBy, signatureImageURL)
const submitPOD = (shipmentId, receivedBy, signatureImageURL) => {
  // US03 - Message 2: DeliveryAppUI -> LogisticsController: captureDigitalPOD(...)
  const result = LogisticsController.captureDigitalPOD(shipmentId, receivedBy, signatureImageURL);
  if (result.success) {
    // US03 - Message 11: LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
    displayPODSuccess(result.podId, result.podReport);
  } else {
    setErrorMsg(result.error);
  }
};

// US03 - Message 11: LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
const displayPODSuccess = (podId, report) => {
  setPodReport(report);
  setTimestamp(report.timestamp);
  setSuccessMsg('POD saved successfully. Shipment status updated to DELIVERED.');
  const shipments = repository.getShipments();
  setShipment(shipments.find(s => s.shipmentId === shipment.shipmentId));
  // US03 - Message 12: DeliveryAppUI -> Driver: showDeliveryCompleted()
  showDeliveryCompleted();
};

// US03 - Message 12: DeliveryAppUI -> Driver: showDeliveryCompleted()
const showDeliveryCompleted = () => {
  // Updates UI post-delivery state
};`
  },
  'LogisticsController.captureDigitalPOD': {
    file: 'src/controllers/LogisticsController.js',
    code: `// LogisticsController.js
// US03 - Message 2: DeliveryAppUI -> LogisticsController: captureDigitalPOD(...)

static captureDigitalPOD(shipmentId, receivedBy, signatureImageURL) {
  repository.addExecutionTrace('DeliveryAppUI -> LogisticsController: captureDigitalPOD...', { shipmentId });
  
  // US03 - Message 3: LogisticsController -> Shipment: getShipmentDetails(shipmentID)
  const shipmentDetails = Shipment.getShipmentDetails(shipmentId);

  const podId = 'POD-77821';
  const podReport = new PODReport(podId, shipmentId);

  // US03 - Message 5: LogisticsController -> PODReport: confirmReceiver(receivedBy)
  podReport.confirmReceiver(receivedBy);

  // US03 - Message 6: LogisticsController -> PODReport: saveSignature(signatureImageURL)
  podReport.saveSignature(signatureImageURL);

  // US03 - Message 7: LogisticsController -> PODReport: generatePODDocument()
  const podDocument = podReport.generatePODDocument();

  // Save to DB
  const reports = repository.getPODReports();
  reports.push(podDocument);
  repository.savePODReports(reports);

  // US03 - Message 9: LogisticsController -> Shipment: updateDeliveryStatus(shipmentID)
  Shipment.updateDeliveryStatus(shipmentId);

  repository.addEvidenceLog('POD generated', \`Digital POD \${podId} generated...\`);
  repository.addEvidenceLog('Shipment marked delivered', \`Shipment \${shipmentId} status updated...\`);

  // US03 - Message 11: LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
  repository.addExecutionTrace(\`LogisticsController -> DeliveryAppUI: displayPODSuccess("\${podId}")\`, { podId });
  
  window.dispatchEvent(new CustomEvent('database-updated'));
  return { success: true, podId, podReport: podDocument };
}`
  },
  'Shipment.getShipmentDetails': {
    file: 'src/models/Shipment.js',
    code: `// Shipment.js
// US03 - Message 3: LogisticsController -> Shipment: getShipmentDetails(shipmentID)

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
}`
  },
  'PODReport.confirmReceiver': {
    file: 'src/models/PODReport.js',
    code: `// PODReport.js
// US03 - Message 5: LogisticsController -> PODReport: confirmReceiver(receivedBy)

confirmReceiver(receivedBy) {
  this.receiverName = receivedBy;
  return this.receiverName;
}`
  },
  'PODReport.saveSignature': {
    file: 'src/models/PODReport.js',
    code: `// PODReport.js
// US03 - Message 6: LogisticsController -> PODReport: saveSignature(signatureImageURL)

saveSignature(signatureImageURL) {
  this.signatureImageURL = signatureImageURL;
  return this.signatureImageURL;
}`
  },
  'PODReport.generatePODDocument': {
    file: 'src/models/PODReport.js',
    code: `// PODReport.js
// US03 - Message 7: LogisticsController -> PODReport: generatePODDocument()

generatePODDocument() {
  this.status = 'Generated';
  this.timestamp = new Date().toLocaleTimeString('he-IL');
  return this;
}`
  },
  'Shipment.updateDeliveryStatus': {
    file: 'src/models/Shipment.js',
    code: `// Shipment.js
// US03 - Message 9: LogisticsController -> Shipment: updateDeliveryStatus(shipmentID)

static updateDeliveryStatus(shipmentId) {
  const shipments = JSON.parse(localStorage.getItem('cl_shipments') || '[]');
  const shipment = shipments.find(s => s.shipmentId === shipmentId);
  const finalPodId = 'POD-77821';
  
  if (shipment) {
    shipment.status = 'Delivered';
    shipment.podId = finalPodId;
    shipment.updatedAt = new Date().toLocaleTimeString('he-IL');
    localStorage.setItem('cl_shipments', JSON.stringify(shipments));

    // Keep route stops synchronized
    const routes = JSON.parse(localStorage.getItem('cl_routes') || '[]');
    routes.forEach(route => {
      const stop = route.stops.find(st => st.shipmentId === shipmentId);
      if (stop) stop.status = 'Delivered';
    });
    localStorage.setItem('cl_routes', JSON.stringify(routes));
  }
  return true;
}`
  }
};

export default function CodeHighlighter({ methodKey, activeTrace }) {
  const fileData = CODE_DATABASE[methodKey];

  if (!fileData) {
    return (
      <div className="bg-slate-900 text-slate-400 p-6 rounded-lg text-xs font-mono border border-slate-800 h-full flex items-center justify-center">
        // Select a message from the sequence list to display its corresponding source code.
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-3 h-full">
      {/* Code Snippet Box */}
      <div className="bg-slate-900 text-slate-100 rounded-lg overflow-hidden border border-slate-800 shadow-lg text-xs font-mono flex-1">
        <div className="bg-slate-850 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>File: {fileData.file}</span>
          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[9px] uppercase font-bold">JavaScript Class Code</span>
        </div>
        <pre className="p-4 overflow-x-auto text-[11px] leading-relaxed max-h-[350px] whitespace-pre-wrap">
          {fileData.code}
        </pre>
      </div>

      {/* Live Execution Panel */}
      <div className="bg-slate-900 text-slate-100 rounded-lg p-4 border border-slate-800 shadow-lg text-xs font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
          <span className="text-[10px] uppercase font-bold text-slate-400">Live Tracer Proximity State</span>
          <span className={`px-2 py-0.2 rounded text-[9px] font-bold ${
            activeTrace ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-slate-800 text-slate-400'
          }`}>
            {activeTrace ? 'ACTIVE CALL RECORDED' : 'AWAITING CALL'}
          </span>
        </div>
        
        {activeTrace ? (
          <div className="space-y-1.5 text-[11px]">
            <p className="text-slate-400">Method Call: <span className="text-white font-bold">{activeTrace.methodCall}</span></p>
            <p className="text-slate-400">Timestamp: <span className="text-green-400 font-bold">{activeTrace.timestamp}</span></p>
            <p className="text-slate-400">Arguments: <span className="text-blue-300 break-all">{activeTrace.output}</span></p>
          </div>
        ) : (
          <p className="text-slate-500 text-[10px] italic">
            Perform the demo action on the dashboard to trigger this method and see live call traces here.
          </p>
        )}
      </div>
    </div>
  );
}
