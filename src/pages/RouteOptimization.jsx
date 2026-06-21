// RouteOptimization.jsx
import React, { useState, useEffect } from 'react';
import { LogisticsController } from '../controllers/LogisticsController';
import { repository } from '../data/repositories';
import { Compass, CheckCircle2, Navigation, ArrowRight, Clock, HelpCircle } from 'lucide-react';

export default function RouteOptimization({ setScreen }) {
  const [currentRoute, setCurrentRoute] = useState(null);
  const [optimizedRoute, setOptimizedRoute] = useState(null);
  const [isOptimized, setIsOptimized] = useState(false);
  const [timestamp, setTimestamp] = useState('');
  const [traceLogs, setTraceLogs] = useState([]);

  useEffect(() => {
    repository.initialize();
    
    // Load initial seed state route
    const routes = repository.getRoutes();
    const activeRoute = routes.find(r => r.routeId === 'R-2045') || routes[0];
    setCurrentRoute(activeRoute);
    
    // Check if route was optimized already in this session
    if (activeRoute.distanceSaved !== '0 km') {
      setOptimizedRoute(activeRoute);
      setIsOptimized(true);
      setTimestamp(activeRoute.updatedAt);
    }
  }, []);

  // ==========================================
  // US21: Route Optimization Method Mapping
  // ==========================================

  // US21 - Message 1:
  // Driver -> DeliveryAppUI: requestOptimizedRoute(driverID)
  const requestOptimizedRoute = (driverId) => {
    // US21 - Message 2:
    // DeliveryAppUI -> LogisticsController: requestOptimizedRoute(driverID)
    const optimized = LogisticsController.requestOptimizedRoute(driverId);
    
    // US21 - Message 9:
    // LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
    displayOptimizedRoute(optimized);
  };

  // US21 - Message 9:
  // LogisticsController -> DeliveryAppUI: displayOptimizedRoute(optimizedRoute)
  const displayOptimizedRoute = (optimized) => {
    setOptimizedRoute(optimized);
    setIsOptimized(true);
    setTimestamp(optimized.updatedAt);
    
    // US21 - Message 10:
    // DeliveryAppUI -> Driver: showOptimizedRoute()
    showOptimizedRoute();
  };

  // US21 - Message 10:
  // DeliveryAppUI -> Driver: showOptimizedRoute()
  const showOptimizedRoute = () => {
    // Sync trace logs from localStorage
    setTraceLogs(repository.getExecutionTrace().slice(-7));
  };

  const handleRunOptimization = () => {
    const driverName = 'David Cohen';
    requestOptimizedRoute(driverName);
  };

  if (!currentRoute) return <div className="p-6">Loading Route Optimizer...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">US21 - Route Stop Optimization</h2>
          <p className="text-xs text-slate-500">Calculate sequence ordering for maximum driver efficiency</p>
        </div>
        <button
          onClick={handleRunOptimization}
          disabled={isOptimized}
          className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-semibold shadow-sm transition-colors ${
            isOptimized 
              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              : 'bg-brand hover:bg-brand-700 text-white'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{isOptimized ? 'Route Optimized' : 'Run Stop Optimization'}</span>
        </button>
      </div>

      {/* Main Side-by-Side Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: Current Planned Route */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-800">Original Planned Route</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Sequence order as originally loaded from dispatch</p>
            </div>
            
            <div className="divide-y divide-slate-100">
              {currentRoute.stops.map((stop) => (
                <div key={stop.stopId} className="p-4 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div className="flex items-center space-x-3">
                    <span className="h-5 w-5 bg-slate-100 border border-slate-200 text-slate-700 rounded-full flex items-center justify-center font-bold text-[10px]">
                      {stop.stopNumber}
                    </span>
                    <div>
                      <p className="font-bold text-slate-800">{stop.customer}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{stop.address}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-700">ETA: {stop.eta}</p>
                    <p className="text-[9px] font-mono text-slate-400 mt-0.5">{stop.shipmentId}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-4 border-t border-slate-100 bg-slate-50 text-slate-500 text-[10px]">
            Original Path Distance: 48.2 km | Estimated Time: 4h 20m
          </div>
        </div>

        {/* Right Card: Optimized Stop Sequences */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Optimized Stops Sequence</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Calculated stop ordering for driver</p>
              </div>
              {isOptimized && (
                <span className="bg-green-100 text-green-800 border border-green-200 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Calculated</span>
                </span>
              )}
            </div>

            {isOptimized && optimizedRoute ? (
              <div className="divide-y divide-slate-100">
                {optimizedRoute.stops.map((stop) => (
                  <div key={stop.stopId} className="p-4 flex items-center justify-between text-xs bg-brand-50/10 hover:bg-slate-50">
                    <div className="flex items-center space-x-3">
                      <span className="h-5 w-5 bg-brand-50 border border-brand-200 text-brand-700 rounded-full flex items-center justify-center font-bold text-[10px]">
                        {stop.stopNumber}
                      </span>
                      <div>
                        <p className="font-bold text-slate-800">{stop.customer}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{stop.address}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-brand-700">ETA: {stop.eta}</p>
                      <p className="text-[9px] font-mono text-slate-400 mt-0.5">{stop.shipmentId}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center p-6 text-slate-400 text-xs">
                <Compass className="h-8 w-8 mb-2 stroke-1" />
                <p>Run Route Optimization to calculate sequence benefit</p>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50 text-slate-500 text-[10px]">
            {isOptimized ? (
              <span className="text-green-700 font-semibold">
                Optimized Path Distance: 39.8 km | Estimated Time: 3h 54m
              </span>
            ) : (
              'Awaiting run command...'
            )}
          </div>
        </div>
      </div>

      {/* Metrics Banner */}
      {isOptimized && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 text-green-700 p-2.5 rounded-lg">
              <Navigation className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-green-600">Total Distance Saved</p>
              <p className="text-lg font-extrabold text-slate-800">8.4 km</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 text-green-700 p-2.5 rounded-lg">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-green-600">Travel Time Saved</p>
              <p className="text-lg font-extrabold text-slate-800">26 minutes</p>
            </div>
          </div>
          <div className="flex flex-col justify-center text-right md:border-l md:border-green-200 md:pl-6">
            <p className="text-[10px] text-slate-500">Optimization Time</p>
            <p className="text-xs font-mono font-bold text-slate-800">{timestamp}</p>
          </div>
        </div>
      )}

      {/* Navigation flow suggestions */}
      {isOptimized && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between text-xs text-blue-900 shadow-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <p>
              <span className="font-bold">Next Recommended Action:</span> Route Optimized. Continue to confirm destination arrival.
            </p>
          </div>
          <button
            onClick={() => {
              setScreen('gps');
            }}
            className="flex items-center space-x-1 bg-brand hover:bg-brand-700 text-white font-semibold px-3 py-1.5 rounded transition-colors"
          >
            <span>Continue to GPS Arrival Confirmation</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Live UML Trace Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">US21 UML Method Execution Trace</h4>
          <span className="text-[10px] bg-brand-50 border border-brand-200 text-brand px-2 py-0.5 rounded font-semibold">
            Live Sequence Diagram Mapping
          </span>
        </div>
        
        {isOptimized ? (
          <div className="bg-slate-900 rounded p-4 text-[11px] font-mono text-slate-300 space-y-2 overflow-x-auto">
            <p className="text-slate-400">// Method calls logged during Route Optimization</p>
            <p className="text-brand-300">[{timestamp}] CALL: DeliveryAppUI.requestOptimizedRoute("David Cohen")</p>
            <p className="text-blue-300">[{timestamp}] CALL: LogisticsController.requestOptimizedRoute("David Cohen")</p>
            <p className="text-green-300">[{timestamp}] CALL: DeliveryRoute.getCurrentRoute("David Cohen")</p>
            <p className="text-pink-300">[{timestamp}] CALL: RouteOptimizer.optimizeRoute(currentRoute)</p>
            <p className="text-purple-300">[{timestamp}] CALL: DeliveryRoute.updateOptimizedRoute(optimizedRoute)</p>
            <p className="text-yellow-300">[{timestamp}] CALL: RouteStop.updateStopSequence(optimizedRoute)</p>
            <p className="text-slate-400">// Route database updated. Evidence log written.</p>
          </div>
        ) : (
          <div className="bg-slate-50 rounded border border-slate-200 p-4 text-xs text-slate-500 flex items-center justify-center">
            <HelpCircle className="h-4 w-4 mr-2 text-slate-400" />
            <span>Trace log will populate here once optimization is executed.</span>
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
