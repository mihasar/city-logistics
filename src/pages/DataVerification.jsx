// DataVerification.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import { Database, Download, ListFilter, FileText } from 'lucide-react';

export default function DataVerification() {
  const [activeTab, setActiveTab] = useState('shipments'); // 'shipments' | 'routes' | 'pods'
  const [shipments, setShipments] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [pods, setPods] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    repository.initialize();
    loadDatabase();

    const handleUpdate = () => loadDatabase();
    window.addEventListener('database-updated', handleUpdate);
    return () => window.removeEventListener('database-updated', handleUpdate);
  }, []);

  const loadDatabase = () => {
    setShipments(repository.getShipments());
    setRoutes(repository.getRoutes());
    setPods(repository.getPODReports());
    setLogs(repository.getEvidenceLogs());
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Arrived':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'In Transit':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Cross-browser stable table row highlighting utilities
  const getRowClass = (shp) => {
    if (shp.shipmentId !== 'S-1003') return 'hover:bg-slate-50 transition-colors';
    if (shp.status === 'Delivered') return 'bg-green-50/70 hover:bg-green-100/70 transition-colors';
    if (shp.status === 'Arrived') return 'bg-blue-50/60 hover:bg-blue-100/60 transition-colors';
    return 'bg-amber-50/30 hover:bg-amber-100/30 transition-colors';
  };

  const getFirstCellClass = (shp) => {
    if (shp.shipmentId !== 'S-1003') return 'px-6 py-4 font-mono font-bold text-slate-900';
    const base = 'px-6 py-4 font-mono font-bold border-l-4 ';
    if (shp.status === 'Delivered') return base + 'border-green-600 text-green-900';
    if (shp.status === 'Arrived') return base + 'border-blue-600 text-blue-900';
    return base + 'border-amber-500 text-amber-900';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center">
            <Database className="h-5 w-5 mr-2 text-slate-700" />
            System Database Verification
          </h2>
          <p className="text-xs text-slate-500">Inspect database records, validation timestamps, and proof reports</p>
        </div>
        <button
          onClick={handleExportLogs}
          className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold px-3 py-2 rounded text-xs transition-colors shadow-sm"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Demo Log</span>
        </button>
      </div>

      {/* Main Database Table Card */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        
        {/* Tab Headers */}
        <div className="border-b border-slate-200 bg-slate-50 flex items-center px-4">
          <button
            onClick={() => setActiveTab('shipments')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'shipments'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Shipments ({shipments.length})
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'routes'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Delivery Routes ({routes.length})
          </button>
          <button
            onClick={() => setActiveTab('pods')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'pods'
                ? 'border-brand text-brand'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            POD Reports ({pods.length})
          </button>
        </div>

        {/* Tab Contents */}
        <div className="overflow-x-auto">
          
          {/* TAB 1: SHIPMENTS */}
          {activeTab === 'shipments' && (
            <table className="min-w-full divide-y divide-slate-250 text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3">Shipment ID</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Route ID</th>
                  <th className="px-6 py-3">Last GPS Validation</th>
                  <th className="px-6 py-3">POD ID</th>
                  <th className="px-6 py-3">Updated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {shipments.map((s) => (
                  <tr
                    key={s.shipmentId}
                    className={getRowClass(s)}
                  >
                    <td className={getFirstCellClass(s)}>{s.shipmentId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{s.customer}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block border px-2 py-0.5 rounded text-[10px] font-semibold ${getStatusColor(s.status)}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-500">R-2045</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block text-[10px] font-bold ${
                        s.lastGPSValidation === 'Validated' 
                          ? 'text-green-600 bg-green-50 border border-green-200 px-1.5 py-0.2 rounded' 
                          : 'text-slate-400'
                      }`}>
                        {s.lastGPSValidation}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-500 font-semibold">
                      {s.podId || <span className="text-slate-300 font-normal">-</span>}
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400">{s.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* TAB 2: ROUTES */}
          {activeTab === 'routes' && (
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3">Route ID</th>
                  <th className="px-6 py-3">Driver Name</th>
                  <th className="px-6 py-3">Vehicle</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Total Stops</th>
                  <th className="px-6 py-3">Distance Saved</th>
                  <th className="px-6 py-3">Time Saved</th>
                  <th className="px-6 py-3">Updated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {routes.map((r) => (
                  <tr key={r.routeId}>
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{r.routeId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{r.driverName}</td>
                    <td className="px-6 py-4 text-slate-500">{r.vehicle}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block border px-2 py-0.5 rounded text-[10px] font-semibold ${getStatusColor(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">{r.totalStops} stops</td>
                    <td className="px-6 py-4 text-green-700 font-semibold">{r.distanceSaved}</td>
                    <td className="px-6 py-4 text-green-700 font-semibold">{r.timeSaved}</td>
                    <td className="px-6 py-4 font-mono text-slate-400">{r.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* TAB 3: POD REPORTS */}
          {activeTab === 'pods' && (
            pods.length > 0 ? (
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <tr>
                    <th className="px-6 py-3">POD ID</th>
                    <th className="px-6 py-3">Shipment ID</th>
                    <th className="px-6 py-3">Receiver Name</th>
                    <th className="px-6 py-3">Signature Image</th>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {pods.map((p) => (
                    <tr key={p.podId}>
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">{p.podId}</td>
                      <td className="px-6 py-4 font-mono text-slate-600">{p.shipmentId}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{p.receiverName}</td>
                      <td className="px-6 py-2">
                        <div className="border border-slate-200 rounded p-1 bg-slate-50 inline-block">
                          <img src={p.signatureImageURL} alt="signature" className="h-6 w-16 object-contain" />
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-500">{p.timestamp}</td>
                      <td className="px-6 py-4">
                        <span className="bg-green-100 text-green-800 border border-green-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                <FileText className="h-8 w-8 mx-auto mb-2 text-slate-350 stroke-1" />
                <p>No POD documents captured yet.</p>
              </div>
            )
          )}
        </div>
      </div>

      {/* Live Activity Evidence Log */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <ListFilter className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-900">Digital Audit Trail / Evidence Log</h3>
        </div>
        
        <div className="space-y-3 max-h-60 overflow-y-auto">
          {logs.slice().reverse().map((log, index) => (
            <div key={index} className="flex items-start justify-between text-xs pb-3 border-b border-slate-100 last:border-0 last:pb-0">
              <div className="space-y-1">
                <p className="font-bold text-slate-800 flex items-center">
                  <span className="h-2 w-2 rounded-full bg-slate-900 mr-2 inline-block shrink-0" />
                  {log.event}
                </p>
                <p className="text-[11px] text-slate-500 pl-4">{log.details}</p>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
