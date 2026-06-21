// GPSArrival.jsx
import React, { useState, useEffect } from 'react';
import { LogisticsController } from '../controllers/LogisticsController';
import { repository } from '../data/repositories';
import { MapPin, Navigation, CheckCircle2, AlertTriangle, HelpCircle, ArrowRight } from 'lucide-react';

export default function GPSArrival({ shipmentId = 'S-1003', setScreen, onSelectShipment }) {
  const [shipment, setShipment] = useState(null);
  const [simulationMode, setSimulationMode] = useState('valid'); // 'valid' | 'invalid'
  const [validationResult, setValidationResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    repository.initialize();
    loadShipmentData();
  }, [shipmentId]);

  const loadShipmentData = () => {
    const shipments = repository.getShipments();
    const activeShipment = shipments.find(s => s.shipmentId === shipmentId) || shipments.find(s => s.shipmentId === 'S-1003');
    setShipment(activeShipment);
    
    // Clear status
    setValidationResult(null);
    setErrorMsg('');
    setSuccessMsg('');
  };

  // ==========================================
  // US01: GPS Arrival Confirmation Method Mapping
  // ==========================================

  // US01 - Message 1:
  // Driver -> DeliveryAppUI: confirmArrival(shipmentID)
  const confirmArrival = (shipmentId) => {
    // Prepare simulated driverLocation based on selected toggle
    const driverLocation = {
      lat: simulationMode === 'valid' ? 32.0621 : 32.0950,
      lng: simulationMode === 'valid' ? 34.7722 : 34.8210,
      isValid: simulationMode === 'valid' // helper flag for GPSLog proximity check
    };

    // US01 - Message 2:
    // DeliveryAppUI -> LogisticsController: requestArrivalConfirmation(shipmentID, driverLocation)
    const result = LogisticsController.requestArrivalConfirmation(shipmentId, driverLocation);

    if (result.success) {
      // US01 - Message 9:
      // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success)
      displayArrivalConfirmation(true, result.proximityResult);
    } else {
      // US01 - Message 7a / 9:
      // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)
      displayArrivalConfirmation(false, result.proximityResult, result.error);
    }
  };

  // US01 - Message 9:
  // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(success)
  // US01 - Message 7a:
  // LogisticsController -> DeliveryAppUI: displayArrivalConfirmation(failed)
  const displayArrivalConfirmation = (success, proximityResult, error = '') => {
    setValidationResult(proximityResult);
    if (success) {
      // US01 - Message 10:
      // DeliveryAppUI -> Driver: showArrivalConfirmed()
      showArrivalConfirmed();
    } else {
      // US01 - Message 8a:
      // DeliveryAppUI -> Driver: showLocationError()
      showLocationError(error);
    }
  };

  // US01 - Message 10:
  // DeliveryAppUI -> Driver: showArrivalConfirmed()
  const showArrivalConfirmed = () => {
    setSuccessMsg('Arrival confirmed successfully. Shipment status updated to ARRIVED.');
    
    // Reload shipment state
    const shipments = repository.getShipments();
    setShipment(shipments.find(s => s.shipmentId === shipment.shipmentId));
  };

  // US01 - Message 8a:
  // DeliveryAppUI -> Driver: showLocationError()
  const showLocationError = (error) => {
    setErrorMsg(error);
  };

  const handleConfirmArrival = () => {
    confirmArrival(shipment.shipmentId);
  };

  if (!shipment) return <div className="p-6">Loading GPS Proximity Validation...</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">US01 - GPS Arrival Confirmation</h2>
        <p className="text-xs text-slate-500">Verify driver proximity coordinates to prevent manual check-in fraud</p>
      </div>

      {/* Main Grid: Details on left, simulation on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Details Panel */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">Shipment Coordinates Verification</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Shipment Target ID</span>
              <p className="font-mono font-bold text-slate-800 text-sm">{shipment.shipmentId}</p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Destination Customer</span>
              <p className="font-bold text-slate-800 text-sm">{shipment.customer}</p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200 md:col-span-2">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Destination Address</span>
              <p className="font-medium text-slate-800">{shipment.address}</p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Target Coordinates</span>
              <p className="font-mono text-slate-700">{shipment.destinationLocation.lat.toFixed(6)}, {shipment.destinationLocation.lng.toFixed(6)}</p>
            </div>
            <div className="space-y-1 bg-slate-50 p-3 rounded border border-slate-200">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Required Range</span>
              <p className="font-semibold text-brand-700">within 100 meters</p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleConfirmArrival}
              className="w-full bg-brand hover:bg-brand-700 text-white font-semibold py-2 px-4 rounded text-xs transition-colors shadow-sm"
            >
              Confirm GPS Arrival
            </button>
          </div>

          {/* Success Panel */}
          {successMsg && (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded p-4 flex items-start space-x-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold">{successMsg}</p>
                <p className="text-[10px] text-green-600 mt-1">
                  GPS Proximity is validated. The system has automatically advanced the shipment status to 'Arrived'.
                </p>
              </div>
            </div>
          )}

          {/* Error Panel */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded p-4 flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-650 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold">Proximity Range Error</p>
                <p className="text-[10px] text-red-600 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Simulation Controller */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">US01 Live Demo Switcher</h3>
          <p className="text-xs text-slate-500">Toggle driver GPS simulator behavior to test sequence branches:</p>
          
          <div className="space-y-2.5">
            <button
              onClick={() => {
                setSimulationMode('valid');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`w-full flex items-center justify-between p-3 border rounded text-left transition-all ${
                simulationMode === 'valid'
                  ? 'border-green-500 bg-green-50/30'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-slate-800">1. Within Range Proximity</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Calculates at 37 meters (Success Branch)</p>
              </div>
              <span className={`h-2.5 w-2.5 rounded-full ${simulationMode === 'valid' ? 'bg-green-500' : 'bg-transparent border border-slate-300'}`} />
            </button>

            <button
              onClick={() => {
                setSimulationMode('invalid');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`w-full flex items-center justify-between p-3 border rounded text-left transition-all ${
                simulationMode === 'invalid'
                  ? 'border-red-500 bg-red-50/30'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-slate-800">2. Outside Range Proximity</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Calculates at 1,200 meters (Fail Branch)</p>
              </div>
              <span className={`h-2.5 w-2.5 rounded-full ${simulationMode === 'invalid' ? 'bg-red-500' : 'bg-transparent border border-slate-300'}`} />
            </button>
          </div>

          {validationResult && (
            <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-1">
              <p className="font-bold text-slate-700">GPS Validation Result:</p>
              <p className="text-slate-500">Calculated Distance: <span className="font-bold text-slate-880">{validationResult.proximityMeters}m</span></p>
              <p className="text-slate-500">GPS Proximity Status: 
                <span className={`ml-1 font-bold ${validationResult.status === 'Validated' ? 'text-green-600' : 'text-red-655'}`}>
                  {validationResult.status}
                </span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">Checked at {validationResult.timestamp}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation flow suggestions */}
      {shipment.status === 'Arrived' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between text-xs text-blue-900 shadow-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <p>
              <span className="font-bold">Next Recommended Action:</span> Destination arrival confirmed. Continue to collect Digital Proof of Delivery.
            </p>
          </div>
          <button
            onClick={() => {
              onSelectShipment(shipment.shipmentId);
              setScreen('pod');
            }}
            className="flex items-center space-x-1 bg-green-600 hover:bg-green-750 text-white font-semibold px-3 py-1.5 rounded transition-colors"
          >
            <span>Continue to Digital POD</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Live UML Trace Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">US01 UML Method Execution Trace</h4>
          <span className="text-[10px] bg-brand-50 border border-brand-200 text-brand px-2 py-0.5 rounded font-semibold">
            Live Sequence Diagram Mapping
          </span>
        </div>

        {validationResult ? (
          <div className="bg-slate-900 rounded p-4 text-[11px] font-mono text-slate-300 space-y-2 overflow-x-auto">
            <p className="text-slate-400">// Method calls logged during GPS Arrival check</p>
            <p className="text-brand-300">[{validationResult.timestamp}] CALL: DeliveryAppUI.confirmArrival("{shipment.shipmentId}")</p>
            <p className="text-blue-300">[{validationResult.timestamp}] CALL: LogisticsController.requestArrivalConfirmation("{shipment.shipmentId}", location)</p>
            <p className="text-green-300">[{validationResult.timestamp}] CALL: Shipment.getShipmentDestination("{shipment.shipmentId}")</p>
            <p className="text-pink-300">[{validationResult.timestamp}] CALL: GPSLog.validateProximity("{shipment.shipmentId}", location, destination)</p>
            
            {validationResult.status === 'Validated' ? (
              <>
                <p className="text-yellow-300">[{validationResult.timestamp}] CALL: Shipment.updateArrivalStatus("{shipment.shipmentId}")</p>
                <p className="text-purple-300">[{validationResult.timestamp}] CALL: DeliveryAppUI.displayArrivalConfirmation(success)</p>
              </>
            ) : (
              <>
                <p className="text-red-450">[{validationResult.timestamp}] CALL: DeliveryAppUI.displayArrivalConfirmation(failed)</p>
                <p className="text-red-450">[{validationResult.timestamp}] CALL: DeliveryAppUI.showLocationError()</p>
              </>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 rounded border border-slate-200 p-4 text-xs text-slate-500 flex items-center justify-center">
            <HelpCircle className="h-4 w-4 mr-2 text-slate-400" />
            <span>Trace log will populate here once validation is executed.</span>
          </div>
        )}

        <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => setScreen('dashboard')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded text-xs transition-colors"
          >
            ← Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
