// FinalSummary.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import { CheckCircle2, Calendar, FileText, Database, ArrowRight, Download } from 'lucide-react';

export default function FinalSummary({ setScreen }) {
  const [timeline, setTimeline] = useState({
    optimized: { time: '14:32:08', status: 'Pending' },
    arrived: { time: '14:45:22', status: 'Pending' },
    pod: { time: '14:52:09', status: 'Pending' }
  });
  
  const [shipment, setShipment] = useState(null);

  useEffect(() => {
    repository.initialize();
    loadTimelineAndShipment();

    const handleUpdate = () => loadTimelineAndShipment();
    window.addEventListener('database-updated', handleUpdate);
    return () => window.removeEventListener('database-updated', handleUpdate);
  }, []);

  const loadTimelineAndShipment = () => {
    const shipments = repository.getShipments();
    const liveShipment = shipments.find(s => s.shipmentId === 'S-1003');
    setShipment(liveShipment);

    const logs = repository.getEvidenceLogs();
    const newTimeline = {
      optimized: { time: '14:32:08', status: 'Pending' },
      arrived: { time: '14:45:22', status: 'Pending' },
      pod: { time: '14:52:09', status: 'Pending' }
    };

    // Find Route optimized event
    const optLog = logs.find(l => l.event === 'Route optimized');
    if (optLog) {
      newTimeline.optimized = { time: optLog.timestamp, status: 'Completed' };
    }

    // Find Arrival confirmed event
    const arrLog = logs.find(l => l.event === 'Arrival confirmed' && l.details.includes('S-1003'));
    if (arrLog) {
      newTimeline.arrived = { time: arrLog.timestamp, status: 'Completed' };
    }

    // Find POD generated event
    const podLog = logs.find(l => l.event === 'POD generated' && l.details.includes('S-1003'));
    if (podLog) {
      newTimeline.pod = { time: podLog.timestamp, status: 'Completed' };
    }

    setTimeline(newTimeline);
  };

  const handleExportLogs = () => {
    const logData = repository.getEvidenceLogs();
    const traceData = repository.getExecutionTrace();
    const exportObject = {
      project: 'City Logistics (Rahiti HaCity)',
      exportTimestamp: new Date().toLocaleString('he-IL'),
      evidenceLogs: logData,
      executionMethodTraces: traceData
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportObject, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', 'city_logistics_demo_log_evidence.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Banner */}
      <div className="bg-green-600 rounded-lg p-6 text-white shadow-md flex items-center justify-between">
        <div className="space-y-1">
          <span className="bg-white/20 text-white border border-white/20 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            Demo Completed
          </span>
          <h2 className="text-xl font-bold tracking-tight">Shipment S-1003 Completed Successfully</h2>
          <p className="text-xs text-green-100">All business requirements and GPS validation steps verified end-to-end</p>
        </div>
        <CheckCircle2 className="h-12 w-12 text-green-200 shrink-0 stroke-2" />
      </div>

      {/* Main timeline + metrics grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Timeline (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-400">Execution Process Timeline</h3>
          
          <div className="relative pl-6 border-l-2 border-slate-100 ml-3 py-2 space-y-6 text-xs">
            {/* Step 1 */}
            <div className="relative">
              <span className={`absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 flex items-center justify-center text-[8px] font-bold ${
                timeline.optimized.status === 'Completed'
                  ? 'bg-green-500 border-green-250 text-white'
                  : 'bg-white border-slate-300 text-slate-500'
              }`}>
                ✓
              </span>
              <div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">1. US21 - Route Optimized</p>
                  <span className="font-mono text-[10px] text-slate-400">{timeline.optimized.time}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Result: Stop sequence re-ordered. Saved 8.4 km / 26 minutes.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <span className={`absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 flex items-center justify-center text-[8px] font-bold ${
                timeline.arrived.status === 'Completed'
                  ? 'bg-green-500 border-green-250 text-white'
                  : 'bg-white border-slate-300 text-slate-500'
              }`}>
                ✓
              </span>
              <div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">2. US01 - Arrival Confirmed</p>
                  <span className="font-mono text-[10px] text-slate-400">{timeline.arrived.time}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Result: GPS proximity validated at 37 meters. Shipment marked ARRIVED.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <span className={`absolute -left-[31px] top-0 h-4 w-4 rounded-full border-2 flex items-center justify-center text-[8px] font-bold ${
                timeline.pod.status === 'Completed'
                  ? 'bg-green-500 border-green-250 text-white'
                  : 'bg-white border-slate-300 text-slate-500'
              }`}>
                ✓
              </span>
              <div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">3. US03 - Digital POD Generated</p>
                  <span className="font-mono text-[10px] text-slate-400">{timeline.pod.time}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Result: Signature and receiver name stored. Shipment marked DELIVERED.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Final Data Summary (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-400">Final Database Record State</h3>
          
          <div className="space-y-2 text-xs border-b border-slate-100 pb-3.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Shipment Status</span>
              <span className={`font-bold px-2 py-0.2 rounded text-[10px] ${
                shipment && shipment.status === 'Delivered' 
                  ? 'bg-green-100 text-green-800 border border-green-200' 
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {shipment ? shipment.status : 'Pending'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">POD Report Link</span>
              <span className="font-mono font-bold text-slate-850">
                {shipment && shipment.podId ? shipment.podId : 'None'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Route Code</span>
              <span className="font-mono font-semibold text-slate-600">R-2045</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Driver Assigned</span>
              <span className="font-bold text-slate-700">David Cohen</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Updated Timestamp</span>
              <span className="font-mono text-slate-500">
                {shipment ? shipment.updatedAt : '-'}
              </span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 flex items-center space-x-1.5 bg-slate-50 p-2.5 rounded border border-slate-200">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Demonstrates complete lifecycle update of Shipment S-1003.</span>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setScreen('pod')}
          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded text-xs border border-slate-300 transition-colors shadow-sm"
        >
          <FileText className="h-4 w-4" />
          <span>View POD Report</span>
        </button>

        <button
          onClick={() => setScreen('data')}
          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded text-xs border border-slate-300 transition-colors shadow-sm"
        >
          <Database className="h-4 w-4" />
          <span>View Updated Data</span>
        </button>

        <button
          onClick={handleExportLogs}
          className="flex items-center space-x-1.5 bg-brand hover:bg-brand-700 text-white font-semibold px-4 py-2 rounded text-xs transition-colors shadow-sm"
        >
          <Download className="h-4 w-4" />
          <span>Export Demo Log</span>
        </button>

        <button
          onClick={() => setScreen('mapping')}
          className="ml-auto flex items-center space-x-1 bg-slate-800 hover:bg-slate-900 text-white font-semibold px-4 py-2 rounded text-xs transition-colors shadow-sm"
        >
          <span>Open Sequence Mapping Mode</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
