class Batch {
  final String id;
  final String inventoryId;
  final String batchNumber;
  final int quantity;
  final DateTime expiryDate;
  final DateTime createdAt;

  Batch({
    required this.id,
    required this.inventoryId,
    required this.batchNumber,
    required this.quantity,
    required this.expiryDate,
    required this.createdAt,
  });

  factory Batch.fromJson(Map<String, dynamic> json) {
    return Batch(
      id: json['id'],
      inventoryId: json['inventoryId'] ?? json['inventory_id'],
      batchNumber: json['batchNumber'] ?? json['batch_number'],
      quantity: json['quantity'] ?? 0,
      expiryDate: DateTime.parse(json['expiryDate'] ?? json['expiry_date']),
      createdAt: DateTime.parse(json['createdAt'] ?? json['created_at']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'inventory_id': inventoryId,
      'batch_number': batchNumber,
      'quantity': quantity,
      'expiry_date': expiryDate.toIso8601String().split('T')[0],
      'created_at': createdAt.toIso8601String(),
    };
  }

  int get daysUntilExpiry {
    final now = DateTime.now();
    final difference = expiryDate.difference(now).inDays;
    return difference > 0 ? difference : 0;
  }

  bool get isExpiringSoon => daysUntilExpiry <= 30;
  bool get isExpired => daysUntilExpiry == 0;
}