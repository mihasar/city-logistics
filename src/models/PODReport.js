// PODReport.js
// Represents the PODReport entity in the system.

export class PODReport {
  constructor(podId, shipmentId, receiverName = '', signatureImageURL = '', timestamp = '', status = 'Ready') {
    this.podId = podId;
    this.shipmentId = shipmentId;
    this.receiverName = receiverName;
    this.signatureImageURL = signatureImageURL;
    this.timestamp = timestamp;
    this.status = status; // 'Ready' | 'Generated'
  }

  // ==========================================
  // US03: Digital POD
  // ==========================================

  // US03 - Message 5:
  // LogisticsController -> PODReport: confirmReceiver(receivedBy)
  confirmReceiver(receivedBy) {
    this.receiverName = receivedBy;
    return this.receiverName;
  }

  // US03 - Message 6:
  // LogisticsController -> PODReport: saveSignature(signatureImageURL)
  saveSignature(signatureImageURL) {
    this.signatureImageURL = signatureImageURL;
    return this.signatureImageURL;
  }

  // US03 - Message 7:
  // LogisticsController -> PODReport: generatePODDocument()
  generatePODDocument() {
    this.status = 'Generated';
    this.timestamp = new Date().toLocaleTimeString('he-IL');
    return this;
  }
}
