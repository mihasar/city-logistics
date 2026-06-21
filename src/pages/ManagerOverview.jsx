// ManagerOverview.jsx
import React, { useState, useEffect } from 'react';
import { repository } from '../data/repositories';
import { BarChart3, AlertCircle, FileText, CheckCircle2, RefreshCw } from 'lucide-react';

export default function ManagerOverview({ setScreen }) {
  const [routes, setRoutes] = useState([]);
  const [pods, setPods] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    repository.initialize();
    loadManagerData();

    const handleUpdate = () => loadManagerData();
    window.addEventListener('database-updated', handleUpdate);
    return () => window.removeEventListener('database-updated', handleUpdate);
  }, []);

  const loadManagerData = () => {
    setRoutes(repository.getRoutes());
    setPods(repository.getPODReports());
    setShipments(repository.getShipments());
    setLogs(repository.getEvidenceLogs());
  };

  // Helper to calculate stops completed for R-2045
  const getRouteProgress = (route) => {
    if (!route || !route.stops) return '0/5';
    // Get live shipment statuses to count completed ones
    const liveShipments = repository.getShipments();
    const completed = route.stops.filter(stop => {
      const live = liveShipments.find(s => s.shipmentId === stop.shipmentId);
      return live && live.status === 'Delivered';
    }).length;
    return `${completed}/${route.totalStops}`;
  };

  // Calculate live KPIs based on database state
  const totalStops = shipments.length;
  const completedPODs = pods.length;
  const confirmedArrivals = shipments.filter(s => s.status === 'Arrived' || s.status === 'Delivered').length;

  return (
    <div className="p-6 space-y-6">
      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-navy-800" />
            Logistics Manager Overview
          </h2>
          <p className="text-xs text-slate-500">Live operations, exceptions monitoring, and driver route compliance tracking</p>
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Office: Lior Mizrahi (Logistics Manager)
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Routes</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-slate-800">3</span>
            <span className="text-xs text-slate-500">in progress</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deliveries Today</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-slate-800">{13 + totalStops}</span>
            <span className="text-xs text-slate-500">total orders</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirmed Arrivals</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-slate-800">{11 + confirmedArrivals}</span>
            <span className="text-xs text-slate-500">GPS verified</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed PODs</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-green-700">{8 + completedPODs}</span>
            <span className="text-xs text-slate-500">signed receipts</span>
          </div>
        </div>
      </div>

      {/* Main split dashboard: progress on left, exceptions on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Route Progress Table (Left 2 columns) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase text-slate-700">Live Route Progress</h3>
              <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded text-[10px] font-semibold">Active Dispatch</span>
            </div>

            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                <tr>
                  <th className="px-6 py-3">Route ID</th>
                  <th className="px-6 py-3">Driver</th>
                  <th className="px-6 py-3">Stops Completed</th>
                  <th className="px-6 py-3">Current Status</th>
                  <th className="px-6 py-3">Last Update</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {/* R-2045 Live Route */}
                {routes.map(r => (
                  <tr key={r.routeId} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{r.routeId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{r.driverName}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{getRouteProgress(r)} stops</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block border px-2 py-0.5 rounded text-[10px] font-semibold ${
                        r.status === 'In Transit' 
                          ? 'bg-amber-100 text-amber-800 border-amber-200' 
                          : r.status === 'Completed'
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400">{r.updatedAt}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setScreen('data')}
                        className="text-brand hover:underline font-semibold"
                      >
                        Inspect Route
                      </button>
                    </td>
                  </tr>
                ))}
                
                {/* Simulated static routes for management complexity */}
                <tr className="hover:bg-slate-50 text-slate-500">
                  <td className="px-6 py-4 font-mono font-bold">R-1882</td>
                  <td className="px-6 py-4 font-semibold">Amir Levi</td>
                  <td className="px-6 py-4 font-medium">8/8 stops</td>
                  <td className="px-6 py-4">
                    <span className="inline-block border border-green-200 bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                      Completed
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono">11:15:20</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-450 hover:underline cursor-not-allowed">Inspect Route</button>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 text-slate-500">
                  <td className="px-6 py-4 font-mono font-bold">R-2009</td>
                  <td className="px-6 py-4 font-semibold">Moshe Levi</td>
                  <td className="px-6 py-4 font-medium">3/5 stops</td>
                  <td className="px-6 py-4">
                    <span className="inline-block border border-amber-250 bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                      In Transit
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono">15:58:12</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-450 hover:underline cursor-not-allowed">Inspect Route</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-slate-100 bg-slate-50 text-[10px] text-slate-400">
            Route status updates are pushed automatically by drivers through the digital POD application.
          </div>
        </div>

        {/* Exceptions Card (Right Column) */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <h3 className="text-xs font-bold uppercase text-slate-700">Operational Exceptions</h3>
          </div>
          
          <div className="space-y-3.5">
            {/* Target Exception 1 */}
            <div className="p-3 bg-red-50/50 border border-red-200 rounded-lg text-xs space-y-1">
              <div className="flex justify-between font-bold text-red-800">
                <span>GPS Proximity Lockout</span>
                <span>S-1007</span>
              </div>
              <p className="text-[10px] text-red-650">Driver attempted arrival confirm while 1.2km away.</p>
              <p className="text-[9px] font-mono text-slate-400 mt-1">Logged at: 13:42:08</p>
            </div>

            {/* Target Exception 2 */}
            <div className="p-3 bg-orange-50/50 border border-orange-200 rounded-lg text-xs space-y-1">
              <div className="flex justify-between font-bold text-orange-800">
                <span>Customer Not Available</span>
                <span>S-1012</span>
              </div>
              <p className="text-[10px] text-orange-650">Delivery attempted. Front gate locked, customer no-reply.</p>
              <p className="text-[9px] font-mono text-slate-400 mt-1">Logged at: 14:12:55</p>
            </div>

            {/* Target Exception 3 */}
            <div className="p-3 bg-orange-50/50 border border-orange-200 rounded-lg text-xs space-y-1">
              <div className="flex justify-between font-bold text-orange-800">
                <span>Missing Signature Bypass</span>
                <span>S-1015</span>
              </div>
              <p className="text-[10px] text-orange-650">Driver bypassed signature block. Requires manual verification.</p>
              <p className="text-[9px] font-mono text-slate-400 mt-1">Logged at: 15:02:11</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent POD reports table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5 space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <FileText className="h-4 w-4 text-slate-500" />
          <h3 className="text-xs font-bold uppercase text-slate-700">Recent Collected POD Reports</h3>
        </div>

        {pods.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pods.map(pod => (
              <div key={pod.podId} className="border border-slate-200 rounded-lg p-3 text-xs bg-slate-50/50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-slate-900">{pod.podId}</span>
                  <span className="bg-green-100 text-green-800 border border-green-200 text-[9px] font-bold px-1.5 py-0.2 rounded">
                    {pod.status}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <p className="text-slate-400 text-[10px]">Shipment: <span className="font-mono font-semibold text-slate-700">{pod.shipmentId}</span></p>
                  <p className="text-slate-400 text-[10px]">Receiver: <span className="font-bold text-slate-700">{pod.receiverName}</span></p>
                  <p className="text-slate-400 text-[10px]">Time: <span className="font-semibold text-slate-700">{pod.timestamp}</span></p>
                </div>
                <div className="border border-slate-200 rounded bg-white p-1 flex justify-center h-14 overflow-hidden">
                  <img src={pod.signatureImageURL} alt="Signature preview" className="max-h-full object-contain" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 text-center text-slate-400 text-xs">
            No digital POD documents received from active drivers in the last hour.
          </div>
        )}
      </div>
    </div>
  );
}
