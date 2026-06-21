// DriverDashboard.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import { Compass, MapPin, PenTool, CheckCircle2, ClipboardList, Info } from 'lucide-react';

export default function DriverDashboard({ setScreen, onSelectShipment }) {
  const [route, setRoute] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    // Initialize database if empty
    repository.initialize();
    
    // Load active route
    const routes = repository.getRoutes();
    const activeRoute = routes.find(r => r.routeId === 'R-2045') || routes[0];
    setRoute(activeRoute);

    // Get logs
    const evidenceLogs = repository.getEvidenceLogs();
    setLogs(evidenceLogs.slice(-4).reverse()); // Get last 4 logs

    const handleUpdate = () => {
      const updatedRoutes = repository.getRoutes();
      const updatedRoute = updatedRoutes.find(r => r.routeId === 'R-2045') || updatedRoutes[0];
      setRoute(updatedRoute);
      setLogs(repository.getEvidenceLogs().slice(-4).reverse());
    };

    window.addEventListener('database-updated', handleUpdate);
    return () => window.removeEventListener('database-updated', handleUpdate);
  }, []);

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

  if (!route) return <div className="p-6">Loading driver dashboard...</div>;

  return (
    <div className="p-6 space-y-6">
      {/* Route Info Cards */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Today's Route Overview</h2>
          <p className="text-xs text-slate-500">Active truck dispatch information</p>
        </div>
        <div className="bg-slate-100 border border-slate-200 text-slate-800 px-3 py-1 rounded text-xs font-semibold">
          Truck ID: {route.vehicle}
        </div>
      </div>

      {/* Route Info Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] uppercase font-semibold text-slate-400">Route ID</p>
          <p className="text-lg font-bold text-slate-800 mt-1">{route.routeId}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] uppercase font-semibold text-slate-400">Total Stops</p>
          <p className="text-lg font-bold text-slate-800 mt-1">{route.totalStops}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] uppercase font-semibold text-slate-400">Est. Duration</p>
          <p className="text-lg font-bold text-slate-800 mt-1">4h 20m</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] uppercase font-semibold text-slate-400">Status</p>
          <span className={`inline-block border px-2.5 py-0.5 rounded text-xs font-semibold mt-1.5 ${getStatusColor(route.status)}`}>
            {route.status}
          </span>
        </div>
      </div>

      {/* Quick Action Navigation Panels */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-3">
        <h3 className="text-xs font-bold uppercase text-slate-400">Quick Operations Selector</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setScreen('optimize')}
            className="flex items-center justify-between p-3 border border-slate-200 hover:border-brand rounded-lg text-left hover:bg-slate-50 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-brand-50 text-brand p-2 rounded-lg">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">US21 Optimize Route</p>
                <p className="text-[10px] text-slate-500">Calculate shortest stop order</p>
              </div>
            </div>
            <span className="text-[10px] text-brand font-semibold group-hover:translate-x-1 transition-transform">Run →</span>
          </button>

          <button
            onClick={() => {
              // Direct default selection of S-1003 for US01 GPS demo
              onSelectShipment('S-1003');
              setScreen('gps');
            }}
            className="flex items-center justify-between p-3 border border-slate-200 hover:border-brand rounded-lg text-left hover:bg-slate-50 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-amber-50 text-amber-700 p-2 rounded-lg">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">US01 Proximity Check</p>
                <p className="text-[10px] text-slate-500">Confirm arrival at destination</p>
              </div>
            </div>
            <span className="text-[10px] text-amber-700 font-semibold group-hover:translate-x-1 transition-transform">Run →</span>
          </button>

          <button
            onClick={() => {
              // Direct selection S-1003 for POD demo
              onSelectShipment('S-1003');
              setScreen('pod');
            }}
            className="flex items-center justify-between p-3 border border-slate-200 hover:border-brand rounded-lg text-left hover:bg-slate-50 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-green-50 text-green-700 p-2 rounded-lg">
                <PenTool className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">US03 Digital POD</p>
                <p className="text-[10px] text-slate-500">Collect signature & recipient</p>
              </div>
            </div>
            <span className="text-[10px] text-green-700 font-semibold group-hover:translate-x-1 transition-transform">Run →</span>
          </button>
        </div>
      </div>

      {/* Stops Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <ClipboardList className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900">Today's Delivery Stops</h3>
          </div>
          <span className="text-xs text-slate-400">Total: {route.stops.length} deliveries</span>
        </div>
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            <tr>
              <th className="px-6 py-3">Stop #</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Address</th>
              <th className="px-6 py-3">Shipment ID</th>
              <th className="px-6 py-3">ETA</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-xs text-slate-700 bg-white">
            {route.stops.map((stop) => {
              // Get actual live shipment status
              const shipments = repository.getShipments();
              const liveShipment = shipments.find(s => s.shipmentId === stop.shipmentId) || stop;
              
              return (
                <tr 
                  key={stop.stopId} 
                  className={stop.shipmentId === 'S-1003' ? 'bg-brand-50/30' : ''}
                >
                  <td className="px-6 py-4 font-bold text-slate-950">#{stop.stopNumber}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{stop.customer}</td>
                  <td className="px-6 py-4 text-slate-500">{stop.address}</td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-600">{stop.shipmentId}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{stop.eta}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block border px-2 py-0.5 rounded-full text-[10px] font-semibold ${getStatusColor(liveShipment.status)}`}>
                      {liveShipment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {liveShipment.status === 'Delivered' ? (
                      <span className="text-green-600 flex items-center justify-end space-x-1 font-semibold text-[11px]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Completed</span>
                      </span>
                    ) : liveShipment.status === 'Arrived' ? (
                      <button
                        onClick={() => {
                          onSelectShipment(stop.shipmentId);
                          setScreen('pod');
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold px-3 py-1 rounded transition-colors text-[11px] shadow-sm"
                      >
                        Collect POD
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          onSelectShipment(stop.shipmentId);
                          setScreen('gps');
                        }}
                        className="bg-brand hover:bg-brand-700 text-white font-semibold px-3 py-1 rounded transition-colors text-[11px] shadow-sm"
                      >
                        Confirm Arrival
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {/* Info panel for demo tracking */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center space-x-2 text-xs text-slate-500">
          <Info className="h-4 w-4 text-slate-400" />
          <p>
            For classroom evaluation, <span className="font-semibold text-slate-700">Shipment S-1003 (Dana Levi)</span> is prepared for the GPS arrival confirmation and signature POD demo.
          </p>
        </div>
      </div>

      {/* System Activity Feed */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase text-slate-400">Driver Operation Logs</h3>
        <div className="space-y-3">
          {logs.map((log, i) => (
            <div key={i} className="flex items-start justify-between text-xs border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
              <div>
                <p className="font-semibold text-slate-800">{log.event}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{log.details}</p>
              </div>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
