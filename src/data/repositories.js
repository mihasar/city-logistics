// repositories.js
// Mock database layer using localStorage to maintain system state and log data.

import { initialUsers, initialShipments, initialRoute } from './seedData';

const KEYS = {
  USERS: 'cl_users',
  SHIPMENTS: 'cl_shipments',
  ROUTES: 'cl_routes',
  POD_REPORTS: 'cl_pod_reports',
  EVIDENCE_LOG: 'cl_evidence_log',
  EXECUTION_TRACE: 'cl_execution_trace',
  CURRENT_USER: 'cl_current_user'
};

export const repository = {
  initialize() {
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(initialUsers));
    }
    if (!localStorage.getItem(KEYS.SHIPMENTS)) {
      localStorage.setItem(KEYS.SHIPMENTS, JSON.stringify(initialShipments));
    }
    if (!localStorage.getItem(KEYS.ROUTES)) {
      localStorage.setItem(KEYS.ROUTES, JSON.stringify([initialRoute]));
    }
    if (!localStorage.getItem(KEYS.POD_REPORTS)) {
      localStorage.setItem(KEYS.POD_REPORTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.EVIDENCE_LOG)) {
      const now = new Date().toLocaleTimeString('he-IL');
      localStorage.setItem(KEYS.EVIDENCE_LOG, JSON.stringify([
        { timestamp: now, event: 'System Initialized', details: 'Mock database initialized with seed data for Rahiti HaCity.' }
      ]));
    }
    if (!localStorage.getItem(KEYS.EXECUTION_TRACE)) {
      localStorage.setItem(KEYS.EXECUTION_TRACE, JSON.stringify([]));
    }
  },

  reset() {
    localStorage.removeItem(KEYS.USERS);
    localStorage.removeItem(KEYS.SHIPMENTS);
    localStorage.removeItem(KEYS.ROUTES);
    localStorage.removeItem(KEYS.POD_REPORTS);
    localStorage.removeItem(KEYS.EVIDENCE_LOG);
    localStorage.removeItem(KEYS.EXECUTION_TRACE);
    localStorage.removeItem(KEYS.CURRENT_USER);
    this.initialize();
  },

  getUsers() {
    return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  },

  getShipments() {
    return JSON.parse(localStorage.getItem(KEYS.SHIPMENTS) || '[]');
  },

  saveShipments(shipments) {
    localStorage.setItem(KEYS.SHIPMENTS, JSON.stringify(shipments));
    window.dispatchEvent(new CustomEvent('database-updated'));
  },

  getRoutes() {
    return JSON.parse(localStorage.getItem(KEYS.ROUTES) || '[]');
  },

  saveRoutes(routes) {
    localStorage.setItem(KEYS.ROUTES, JSON.stringify(routes));
    window.dispatchEvent(new CustomEvent('database-updated'));
  },

  getPODReports() {
    return JSON.parse(localStorage.getItem(KEYS.POD_REPORTS) || '[]');
  },

  savePODReports(reports) {
    localStorage.setItem(KEYS.POD_REPORTS, JSON.stringify(reports));
    window.dispatchEvent(new CustomEvent('database-updated'));
  },

  getEvidenceLogs() {
    return JSON.parse(localStorage.getItem(KEYS.EVIDENCE_LOG) || '[]');
  },

  addEvidenceLog(event, details) {
    const logs = this.getEvidenceLogs();
    const timestamp = new Date().toLocaleTimeString('he-IL');
    logs.push({ timestamp, event, details });
    localStorage.setItem(KEYS.EVIDENCE_LOG, JSON.stringify(logs));
    window.dispatchEvent(new CustomEvent('database-updated'));
  },

  getExecutionTrace() {
    return JSON.parse(localStorage.getItem(KEYS.EXECUTION_TRACE) || '[]');
  },

  addExecutionTrace(methodCall, output) {
    const trace = this.getExecutionTrace();
    const timestamp = new Date().toLocaleTimeString('he-IL');
    trace.push({
      timestamp,
      methodCall,
      output: JSON.stringify(output)
    });
    localStorage.setItem(KEYS.EXECUTION_TRACE, JSON.stringify(trace));
    window.dispatchEvent(new CustomEvent('execution-trace-added'));
  },

  clearExecutionTrace() {
    localStorage.setItem(KEYS.EXECUTION_TRACE, JSON.stringify([]));
    window.dispatchEvent(new CustomEvent('execution-trace-added'));
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || 'null');
  },

  setCurrentUser(user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  }
};
