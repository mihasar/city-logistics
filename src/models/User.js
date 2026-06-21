// User.js
// Represents users in the City Logistics system (Drivers, Logistics Managers, Admins).

export class User {
  constructor(userId, name, role, password) {
    this.userId = userId;
    this.name = name;
    this.role = role; // 'Driver' | 'Logistics Manager' | 'Admin'
    this.password = password;
  }
}
