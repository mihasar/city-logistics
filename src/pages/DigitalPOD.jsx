// DigitalPOD.jsx
import React, { useState, useEffect } from 'react';
import { LogisticsController } from '../controllers/LogisticsController';
import { repository } from '../data/repositories';
import SignaturePad from '../components/SignaturePad';
import { FileText, CheckCircle2, AlertTriangle, ArrowRight, HelpCircle, Database } from 'lucide-react';

export default function DigitalPOD({ shipmentId = 'S-1003', setScreen }) {
  const [shipment, setShipment] = useState(null);
  const [receiverName, setReceiverName] = useState('');
  const [signatureImage, setSignatureImage] = useState('');
  const [podReport, setPodReport] = useState(null);
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    repository.initialize();
    loadShipmentData();
  }, [shipmentId]);

  const loadShipmentData = () => {
    const shipments = repository.getShipments();
    const activeShipment = shipments.find(s => s.shipmentId === shipmentId) || shipments.find(s => s.shipmentId === 'S-1003');
    setShipment(activeShipment);
    
    // Check if POD already exists for this shipment
    const reports = repository.getPODReports();
    const existingReport = reports.find(r => r.shipmentId === activeShipment.shipmentId);
    if (existingReport) {
      setPodReport(existingReport);
      setReceiverName(existingReport.receiverName);
      setSignatureImage(existingReport.signatureImageURL);
      setSuccessMsg('POD saved successfully. Shipment status updated to DELIVERED.');
      setTimestamp(existingReport.timestamp);
    } else {
      setPodReport(null);
      setReceiverName(activeShipment.customer); // Auto-fill with customer name as default
      setSignatureImage('');
      setSuccessMsg('');
      setErrorMsg('');
    }
  };

  // ==========================================
  // US03: Digital POD Method Mapping
  // ==========================================

  // US03 - Message 1:
  // Driver -> DeliveryAppUI: submitPOD(shipmentID, receivedBy, signatureImageURL)
  const submitPOD = (shipmentId, receivedBy, signatureImageURL) => {
    // US03 - Message 2:
    // DeliveryAppUI -> LogisticsController: captureDigitalPOD(shipmentID, receivedBy, signatureImageURL)
    const result = LogisticsController.captureDigitalPOD(shipmentId, receivedBy, signatureImageURL);

    if (result.success) {
      // US03 - Message 11:
      // LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
      displayPODSuccess(result.podId, result.podReport);
    } else {
      setErrorMsg(result.error);
    }
  };

  // US03 - Message 11:
  // LogisticsController -> DeliveryAppUI: displayPODSuccess(podID)
  const displayPODSuccess = (podId, report) => {
    setPodReport(report);
    setTimestamp(report.timestamp);
    setSuccessMsg('POD saved successfully. Shipment status updated to DELIVERED.');
    
    // Reload shipment state
    const shipments = repository.getShipments();
    setShipment(shipments.find(s => s.shipmentId === shipment.shipmentId));

    // US03 - Message 12:
    // DeliveryAppUI -> Driver: showDeliveryCompleted()
    showDeliveryCompleted();
  };

  // US03 - Message 12:
  // DeliveryAppUI -> Driver: showDeliveryCompleted()
  const showDeliveryCompleted = () => {
    // Custom post-delivery state updates can go here
  };

  const handleSaveSignature = (dataUrl) => {
    setSignatureImage(dataUrl);
    setErrorMsg('');
  };

  const handleSubmitPOD = () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!receiverName.trim()) {
      setErrorMsg('Please enter the receiver name.');
      return;
    }

    if (!signatureImage) {
      setErrorMsg('Please add a digital signature before completing delivery.');
      return;
    }

    submitPOD(shipment.shipmentId, receiverName, signatureImage);
  };

  if (!shipment) return <div className="p-6">Loading Digital Proof of Delivery...</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">US03 - Digital Proof of Delivery (POD)</h2>
        <p className="text-xs text-slate-500">Collect recipient verification details and signature image to finalize delivery</p>
      </div>

      {shipment.status !== 'Arrived' && shipment.status !== 'Delivered' && (
        <div className="bg-amber-50 border border-amber-250 text-amber-900 px-4 py-3 rounded text-xs flex items-start space-x-2">
          <AlertTriangle className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
          <div>
            <span className="font-bold">Notice:</span> Recommended flow: complete GPS Arrival Confirmation before generating POD. For classroom demo purposes, POD generation is still enabled.
          </div>
        </div>
      )}

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Delivery details + inputs */}
        <div className="space-y-6">
          
          {/* Card: Delivery details */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-400">Delivery Details</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Shipment ID</p>
                <p className="font-mono font-semibold text-slate-800">{shipment.shipmentId}</p>
              </div>
              <div>
                <p className="text-slate-400">Customer</p>
                <p className="font-semibold text-slate-800">{shipment.customer}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">Address</p>
                <p className="font-semibold text-slate-800">{shipment.address}</p>
              </div>
              <div>
                <p className="text-slate-400">Items Ordered</p>
                <p className="font-semibold text-slate-800">{shipment.items}</p>
              </div>
              <div>
                <p className="text-slate-400">Current Status</p>
                <span className={`inline-block font-semibold mt-1 px-2 py-0.5 rounded text-[10px] ${
                  shipment.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {shipment.status}
                </span>
              </div>
            </div>
          </div>

          {/* Card: Input Confirmation */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase text-slate-400">Receiver Confirmation</h3>
            
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-750 px-3 py-2 rounded text-xs font-semibold flex items-center space-x-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-red-650" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="receiver-name" className="block text-xs font-semibold text-slate-700">
                Receiver Name
              </label>
              <input
                id="receiver-name"
                type="text"
                value={receiverName}
                onChange={(e) => {
                  setReceiverName(e.target.value);
                  setErrorMsg('');
                }}
                disabled={shipment.status === 'Delivered'}
                placeholder="Name of person accepting delivery"
                className="w-full text-xs border border-slate-350 p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Customer Signature
              </label>
              {shipment.status === 'Delivered' ? (
                <div className="border border-slate-200 rounded bg-slate-50 h-32 flex items-center justify-center overflow-hidden">
                  <img src={signatureImage} alt="Signature" className="max-h-full object-contain" />
                </div>
              ) : (
                <SignaturePad onSave={handleSaveSignature} initialSignature={signatureImage} />
              )}
            </div>

            {shipment.status !== 'Delivered' && (
              <button
                onClick={handleSubmitPOD}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded text-xs transition-colors shadow-sm"
              >
                Save POD Document
              </button>
            )}
          </div>
        </div>

        {/* Right Side: POD Report Preview */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-250 rounded-lg shadow-md overflow-hidden flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-800 text-white flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-slate-300" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">POD Report Preview</h3>
                </div>
                {podReport && (
                  <span className="bg-green-500/20 text-green-300 border border-green-500/35 px-2 py-0.5 rounded text-[10px] font-semibold">
                    Document Signed
                  </span>
                )}
              </div>

              {podReport ? (
                <div className="p-6 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-3">
                    <div>
                      <p className="text-slate-400">POD Report ID</p>
                      <p className="font-mono font-bold text-slate-800">{podReport.podId}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Target Shipment</p>
                      <p className="font-mono font-semibold text-slate-600">{podReport.shipmentId}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Accepted By</p>
                      <p className="font-bold text-slate-850">{podReport.receiverName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Delivery Time</p>
                      <p className="font-medium text-slate-800">{podReport.timestamp}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Digital Signature Record</p>
                    <div className="border border-slate-200 rounded p-2 bg-slate-50 flex items-center justify-center h-28 overflow-hidden">
                      <img src={podReport.signatureImageURL} alt="Signature preview" className="max-h-full object-contain" />
                    </div>
                  </div>

                  <div className="pt-2 text-center text-[10px] text-slate-400">
                    Document securely saved locally. Timestamps stored in Evidence Log.
                  </div>
                </div>
              ) : (
                <div className="h-72 flex flex-col items-center justify-center p-6 text-slate-400 text-xs text-center space-y-2">
                  <FileText className="h-10 w-10 text-slate-300 stroke-1" />
                  <div>
                    <p className="font-bold">No POD Document Compiled</p>
                    <p className="text-[10px] text-slate-500 max-w-xs mt-1">
                      Enter the receiver name and collect a digital signature on the left panel to generate the PDF proof of arrival document.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {successMsg && (
              <div className="mx-6 mb-6 p-3 bg-green-50 border border-green-200 text-green-800 rounded flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                <p className="text-xs font-bold">{successMsg}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation flow suggestions */}
      {podReport && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-900 shadow-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
            <p>
              <span className="font-bold">Next Recommended Action:</span> POD document submitted successfully. Review system results.
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setScreen('summary')}
              className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-900 text-white font-semibold px-3 py-1.5 rounded transition-colors"
            >
              <span>View Delivery Summary</span>
              <ArrowRight className="h-3 w-3" />
            </button>
            <button
              onClick={() => setScreen('data')}
              className="flex items-center space-x-1.5 bg-brand hover:bg-brand-700 text-white font-semibold px-3 py-1.5 rounded transition-colors"
            >
              <Database className="h-3.5 w-3.5" />
              <span>View Data Verification</span>
            </button>
          </div>
        </div>
      )}

      {/* Live UML Trace Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">US03 UML Method Execution Trace</h4>
          <span className="text-[10px] bg-brand-50 border border-brand-200 text-brand px-2 py-0.5 rounded font-semibold">
            Live Sequence Diagram Mapping
          </span>
        </div>

        {podReport ? (
          <div className="bg-slate-900 rounded p-4 text-[11px] font-mono text-slate-300 space-y-2 overflow-x-auto">
            <p className="text-slate-400">// Method calls logged during Digital POD submission</p>
            <p className="text-brand-300">[{timestamp}] CALL: DeliveryAppUI.submitPOD("{shipment.shipmentId}", "{receiverName}", signature)</p>
            <p className="text-blue-300">[{timestamp}] CALL: LogisticsController.captureDigitalPOD("{shipment.shipmentId}", "{receiverName}", signature)</p>
            <p className="text-green-300">[{timestamp}] CALL: Shipment.getShipmentDetails("{shipment.shipmentId}")</p>
            <p className="text-pink-300">[{timestamp}] CALL: podReport.confirmReceiver("{receiverName}")</p>
            <p className="text-yellow-300">[{timestamp}] CALL: podReport.saveSignature(signature)</p>
            <p className="text-purple-300">[{timestamp}] CALL: podReport.generatePODDocument()</p>
            <p className="text-teal-300">[{timestamp}] CALL: Shipment.updateDeliveryStatus("{shipment.shipmentId}")</p>
            <p className="text-indigo-300">[{timestamp}] CALL: DeliveryAppUI.displayPODSuccess("{podReport.podId}")</p>
            <p className="text-emerald-300">[{timestamp}] CALL: DeliveryAppUI.showDeliveryCompleted()</p>
            <p className="text-slate-400">// Shipment state committed to localStorage. Evidence logs written.</p>
          </div>
        ) : (
          <div className="bg-slate-50 rounded border border-slate-200 p-4 text-xs text-slate-500 flex items-center justify-center">
            <HelpCircle className="h-4 w-4 mr-2 text-slate-400" />
            <span>Trace log will populate here once POD is generated and saved.</span>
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
