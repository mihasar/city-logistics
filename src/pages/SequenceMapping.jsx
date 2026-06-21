// SequenceMapping.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import CodeHighlighter from '../components/CodeHighlighter';
import { FileCode, Play, AlertCircle, RefreshCw, Layers } from 'lucide-react';

const SEQUENCE_SCHEMATICS = {
  US21: {
    title: 'US21 — Route Optimization',
    description: 'Driver requests optimized stop sequence to improve delivery route efficiency.',
    steps: [
      { id: 1, label: '1. Driver → DeliveryAppUI: requestOptimizedRoute(driverID)', key: 'DeliveryAppUI.requestOptimizedRoute' },
      { id: 2, label: '2. DeliveryAppUI → LogisticsController: requestOptimizedRoute(driverID)', key: 'LogisticsController.requestOptimizedRoute' },
      { id: 3, label: '3. LogisticsController → DeliveryRoute: getCurrentRoute(driverID)', key: 'DeliveryRoute.getCurrentRoute' },
      { id: 4, label: '4. DeliveryRoute → LogisticsController: currentRoute (Return)', key: 'DeliveryRoute.getCurrentRoute' },
      { id: 5, label: '5. LogisticsController → RouteOptimizer: optimizeRoute(currentRoute)', key: 'RouteOptimizer.optimizeRoute' },
      { id: 6, label: '6. RouteOptimizer → LogisticsController: optimizedRoute (Return)', key: 'RouteOptimizer.optimizeRoute' },
      { id: 7, label: '7. LogisticsController → DeliveryRoute: updateOptimizedRoute(optimizedRoute)', key: 'DeliveryRoute.updateOptimizedRoute' },
      { id: 8, label: '8. LogisticsController → RouteStop: updateStopSequence(optimizedRoute)', key: 'RouteStop.updateStopSequence' },
      { id: 9, label: '9. LogisticsController → DeliveryAppUI: displayOptimizedRoute(optimizedRoute)', key: 'LogisticsController.requestOptimizedRoute' },
      { id: 10, label: '10. DeliveryAppUI → Driver: showOptimizedRoute()', key: 'DeliveryAppUI.requestOptimizedRoute' }
    ]
  },
  US01: {
    title: 'US01 — GPS Arrival Confirmation',
    description: 'Driver confirms arrival; controller validates GPS coordinates against target destination.',
    steps: [
      { id: 1, label: '1. Driver → DeliveryAppUI: confirmArrival(shipmentID)', key: 'DeliveryAppUI.confirmArrival' },
      { id: 2, label: '2. DeliveryAppUI → LogisticsController: requestArrivalConfirmation(shipmentID, driverLocation)', key: 'LogisticsController.requestArrivalConfirmation' },
      { id: 3, label: '3. LogisticsController → Shipment: getShipmentDestination(shipmentID)', key: 'Shipment.getShipmentDestination' },
      { id: 4, label: '4. Shipment → LogisticsController: destinationLocation (Return)', key: 'Shipment.getShipmentDestination' },
      { id: 5, label: '5. LogisticsController → GPSLog: validateProximity(shipmentID, driverLocation, destinationLocation)', key: 'GPSLog.validateProximity' },
      { id: 6, label: '6. GPSLog → LogisticsController: proximityStatus (Return)', key: 'GPSLog.validateProximity' },
      { id: 7, label: '7. [Valid Branch] LogisticsController → Shipment: updateArrivalStatus(shipmentID)', key: 'Shipment.updateArrivalStatus' },
      { id: 8, label: '8. [Valid Branch] LogisticsController → DeliveryAppUI: displayArrivalConfirmation(success)', key: 'LogisticsController.requestArrivalConfirmation' },
      { id: 9, label: '9. [Invalid Branch] LogisticsController → DeliveryAppUI: displayArrivalConfirmation(failed)', key: 'LogisticsController.requestArrivalConfirmation' },
      { id: 10, label: '10. [Invalid Branch] DeliveryAppUI → Driver: showLocationError()', key: 'DeliveryAppUI.confirmArrival' }
    ]
  },
  US03: {
    title: 'US03 — Digital POD',
    description: 'Driver collects receiver name and signature drawing, creating a verified POD document.',
    steps: [
      { id: 1, label: '1. Driver → DeliveryAppUI: submitPOD(shipmentID, receivedBy, signatureImageURL)', key: 'DeliveryAppUI.submitPOD' },
      { id: 2, label: '2. DeliveryAppUI → LogisticsController: captureDigitalPOD(shipmentID, receivedBy, signatureImageURL)', key: 'LogisticsController.captureDigitalPOD' },
      { id: 3, label: '3. LogisticsController → Shipment: getShipmentDetails(shipmentID)', key: 'Shipment.getShipmentDetails' },
      { id: 4, label: '4. Shipment → LogisticsController: shipmentDetails (Return)', key: 'Shipment.getShipmentDetails' },
      { id: 5, label: '5. LogisticsController → PODReport: confirmReceiver(receivedBy)', key: 'PODReport.confirmReceiver' },
      { id: 6, label: '6. LogisticsController → PODReport: saveSignature(signatureImageURL)', key: 'PODReport.saveSignature' },
      { id: 7, label: '7. LogisticsController → PODReport: generatePODDocument()', key: 'PODReport.generatePODDocument' },
      { id: 8, label: '8. PODReport → LogisticsController: podDocument (Return)', key: 'PODReport.generatePODDocument' },
      { id: 9, label: '9. LogisticsController → Shipment: updateDeliveryStatus(shipmentID)', key: 'Shipment.updateDeliveryStatus' },
      { id: 10, label: '10. Shipment → LogisticsController: deliveryStatusUpdated (Return)', key: 'Shipment.updateDeliveryStatus' },
      { id: 11, label: '11. LogisticsController → DeliveryAppUI: displayPODSuccess(podID)', key: 'LogisticsController.captureDigitalPOD' },
      { id: 12, label: '12. DeliveryAppUI → Driver: showDeliveryCompleted()', key: 'DeliveryAppUI.submitPOD' }
    ]
  }
};

export default function SequenceMapping() {
  const [selectedUsecase, setSelectedUsecase] = useState('US21');
  const [selectedStep, setSelectedStep] = useState(null);
  const [executionTrace, setExecutionTrace] = useState([]);

  useEffect(() => {
    repository.initialize();
    loadTrace();

    const handleTraceUpdate = () => loadTrace();
    window.addEventListener('execution-trace-added', handleTraceUpdate);
    window.addEventListener('database-updated', handleTraceUpdate);
    return () => {
      window.removeEventListener('execution-trace-added', handleTraceUpdate);
      window.removeEventListener('database-updated', handleTraceUpdate);
    };
  }, []);

  const loadTrace = () => {
    setExecutionTrace(repository.getExecutionTrace());
  };

  const handleClearTrace = () => {
    if (window.confirm('Clear live execution trace history?')) {
      repository.clearExecutionTrace();
    }
  };

  const getActiveTraceForStep = (stepKey) => {
    if (!stepKey) return null;
    const traces = [...executionTrace].reverse();
    
    return traces.find(t => {
      const call = t.methodCall.toLowerCase();
      
      switch (stepKey) {
        case 'DeliveryAppUI.requestOptimizedRoute':
          return call.includes('requestoptimizedroute') && call.includes('appui');
        case 'LogisticsController.requestOptimizedRoute':
          return call.includes('requestoptimizedroute') && call.includes('logisticscontroller');
        case 'DeliveryRoute.getCurrentRoute':
          return call.includes('getcurrentroute');
        case 'RouteOptimizer.optimizeRoute':
          return call.includes('optimizeroute');
        case 'DeliveryRoute.updateOptimizedRoute':
          return call.includes('updateoptimizedroute');
        case 'RouteStop.updateStopSequence':
          return call.includes('updatestopsequence');
          
        case 'DeliveryAppUI.confirmArrival':
          return call.includes('confirmarrival') && call.includes('appui');
        case 'LogisticsController.requestArrivalConfirmation':
          return call.includes('requestarrivalconfirmation');
        case 'Shipment.getShipmentDestination':
          return call.includes('getshipmentdestination');
        case 'GPSLog.validateProximity':
          return call.includes('validateproximity');
        case 'Shipment.updateArrivalStatus':
          return call.includes('updatearrivalstatus');
          
        case 'DeliveryAppUI.submitPOD':
          return call.includes('submitpod') && call.includes('appui');
        case 'LogisticsController.captureDigitalPOD':
          return call.includes('capturedigitalpod');
        case 'Shipment.getShipmentDetails':
          return call.includes('getshipmentdetails');
        case 'PODReport.confirmReceiver':
          return call.includes('confirmreceiver');
        case 'PODReport.saveSignature':
          return call.includes('savesignature');
        case 'PODReport.generatePODDocument':
          return call.includes('generatepoddocument');
        case 'Shipment.updateDeliveryStatus':
          return call.includes('updatedeliverystatus');
        default:
          return false;
      }
    });
  };

  const activeUsecase = SEQUENCE_SCHEMATICS[selectedUsecase];
  const activeTrace = selectedStep ? getActiveTraceForStep(selectedStep.key) : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center">
            <Layers className="h-5 w-5 mr-2 text-brand" />
            UML Sequence ↔ Code Mapping Mode
          </h2>
          <p className="text-xs text-slate-500">Live validation trace demonstrating Part B design matches Part C code classes and methods</p>
        </div>
        
        {/* Dropdown selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-semibold">Select Requirement:</span>
          <select
            value={selectedUsecase}
            onChange={(e) => {
              setSelectedUsecase(e.target.value);
              setSelectedStep(null);
            }}
            className="text-xs border border-slate-350 p-2 rounded bg-white font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="US21">US21 — Route Optimization</option>
            <option value="US01">US01 — GPS Arrival Confirmation</option>
            <option value="US03">US03 — Digital POD</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Left for message list, Right for source code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Panel: List of Sequence Messages (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">{activeUsecase.title}</h3>
              <p className="text-[11px] text-slate-400 mt-1">{activeUsecase.description}</p>
            </div>
            
            <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
              <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mb-2">Sequence Messages (Click to view code)</p>
              {activeUsecase.steps.map((step, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedStep(step)}
                  className={`w-full text-left p-2.5 rounded text-[11px] font-mono border transition-all ${
                    selectedStep?.id === step.id && selectedStep?.key === step.key
                      ? 'bg-brand text-white border-brand shadow-sm font-bold scale-[1.01]'
                      : 'bg-slate-50 text-slate-650 hover:bg-slate-100 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-slate-50 border border-slate-200 rounded p-3 text-[10px] text-slate-500 mt-4">
            <span className="font-bold text-slate-700">Presentation Hint:</span> Click any sequence step above to inspect the matching ES6 class methods in the right-side code viewer.
          </div>
        </div>

        {/* Right Panel: Code Viewer (7 cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-2">
          <div className="flex items-center text-xs font-bold text-slate-500">
            <FileCode className="h-4 w-4 mr-1 text-slate-500" />
            <span>Class/Method Source Code</span>
          </div>
          <CodeHighlighter methodKey={selectedStep?.key || ''} activeTrace={activeTrace} />
        </div>
      </div>

      {/* Bottom Panel: Live Execution Trace */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Play className="h-4 w-4 text-green-600 animate-pulse" />
            <h3 className="text-xs font-bold uppercase text-slate-400">Live Execution Method Log (Classroom Demo Trace)</h3>
          </div>
          
          <button
            onClick={handleClearTrace}
            className="flex items-center space-x-1 text-red-650 hover:text-red-700 font-semibold text-[10px] bg-slate-50 border border-slate-200 hover:border-slate-350 px-2.5 py-1 rounded transition-colors"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Clear Trace</span>
          </button>
        </div>

        {executionTrace.length > 0 ? (
          <div className="bg-slate-900 rounded p-4 text-[11px] font-mono text-slate-300 space-y-2 max-h-56 overflow-y-auto">
            {executionTrace.slice().reverse().map((trace, i) => (
              <div key={i} className="flex items-start justify-between border-b border-slate-800 pb-2 last:border-0 last:pb-0">
                <div>
                  <span className="text-green-400 font-bold">EXECUTE: </span>
                  <span className="text-slate-100 font-bold">{trace.methodCall}</span>
                  <div className="text-[10px] text-slate-500 mt-1 pl-4">
                    Output: <span className="text-slate-400">{trace.output}</span>
                  </div>
                </div>
                <span className="text-brand-300 text-[10px] bg-slate-800 px-1.5 py-0.5 rounded font-mono ml-4 shrink-0">
                  {trace.timestamp}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 rounded border border-slate-200 p-6 text-center text-xs text-slate-500">
            <AlertCircle className="h-5 w-5 mx-auto mb-2 text-slate-400" />
            <p className="font-bold text-slate-700">No Method Execution Log Recorded</p>
            <p className="text-[10px] text-slate-500 max-w-sm mx-auto mt-0.5">
              Perform route optimization, confirm a GPS arrival, or complete a POD delivery. The system will log calls with exact parameters and timestamps here in real time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
