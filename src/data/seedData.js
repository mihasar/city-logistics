// seedData.js
// Mock seed data representing Rahiti HaCity's initial logistics database state.

import { User } from '../models/User';
import { Shipment } from '../models/Shipment';
import { DeliveryRoute } from '../models/DeliveryRoute';
import { RouteStop } from '../models/RouteStop';

export const initialUsers = [
  new User('david_cohen', 'David Cohen', 'Driver', 'driver123'),
  new User('lior_mizrahi', 'Lior Mizrahi', 'Logistics Manager', 'manager123'),
  new User('admin', 'Demo Admin', 'Admin', 'admin123')
];

export const initialShipments = [
  new Shipment('S-1001', 'Cohen Family', '18 Herzl St, Rishon LeZion', 'Planned', { lat: 31.9632, lng: 34.8083 }, '054-9876543', '1x Wardrobe, 2x Side Tables'),
  new Shipment('S-1002', 'Levi Home', '42 Sokolov St, Holon', 'Planned', { lat: 32.0161, lng: 34.7731 }, '052-1112223', '1x Dining Table, 4x Chairs'),
  new Shipment('S-1003', 'Dana Levi', '12 Herzl St, Tel Aviv', 'Planned', { lat: 32.0624, lng: 34.7725 }, '054-1234567', '1x Sofa Bed, 1x Coffee Table'),
  new Shipment('S-1004', 'Mizrahi Residence', '11 Balfour St, Bat Yam', 'Planned', { lat: 32.0163, lng: 34.7431 }, '050-8889990', '2x Mattresses'),
  new Shipment('S-1005', 'Rosenberg Apt', '27 Weizmann St, Givatayim', 'Planned', { lat: 32.0722, lng: 34.8105 }, '053-4445556', '1x Bookshelf, 1x Desk')
];

export const initialRouteStops = [
  new RouteStop('RS-01', 1, 'S-1001', 'Cohen Family', '18 Herzl St, Rishon LeZion', '09:10', 'Planned'),
  new RouteStop('RS-02', 2, 'S-1002', 'Levi Home', '42 Sokolov St, Holon', '10:05', 'Planned'),
  new RouteStop('RS-03', 3, 'S-1003', 'Dana Levi', '12 Herzl St, Tel Aviv', '11:20', 'Planned'),
  new RouteStop('RS-04', 4, 'S-1004', 'Mizrahi Residence', '11 Balfour St, Bat Yam', '12:10', 'Planned'),
  new RouteStop('RS-05', 5, 'S-1005', 'Rosenberg Apt', '27 Weizmann St, Givatayim', '13:00', 'Planned')
];

export const initialRoute = new DeliveryRoute(
  'R-2045',
  'David Cohen',
  '332-45-901',
  'Planned',
  5,
  initialRouteStops
);
