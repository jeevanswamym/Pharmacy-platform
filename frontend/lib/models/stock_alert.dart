import 'inventory.dart';

enum AlertType { lowStock, expiry }

class StockAlert {
  final String id;
  final String pharmacyId;
  final String inventoryId;
  final AlertType alertType;
  final String message;
  final bool isResolved;
  final DateTime createdAt;
  final Inventory? inventory;

  StockAlert({
    required this.id,
    required this.pharmacyId,
    required this.inventoryId,
    required this.alertType,
    required this.message,
    required this.isResolved,
    required this.createdAt,
    this.inventory,
  });

  factory StockAlert.fromJson(Map<String, dynamic> json) {
    return StockAlert(
      id: json['id'],
      pharmacyId: json['pharmacyId'] ?? json['pharmacy_id'],
      inventoryId: json['inventoryId'] ?? json['inventory_id'],
      alertType: AlertType.values.firstWhere(
        (e) => e.name.toLowerCase() == (json['alertType'] ?? json['alert_type']).toString().toLowerCase(),
        orElse: () => AlertType.lowStock,
      ),
      message: json['message'],
      isResolved: json['isResolved'] ?? json['is_resolved'] ?? false,
      createdAt: DateTime.parse(json['createdAt'] ?? json['created_at']),
      inventory: json['inventory'] != null ? Inventory.fromJson(json['inventory']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'pharmacy_id': pharmacyId,
      'inventory_id': inventoryId,
      'alert_type': alertType.name.toUpperCase(),
      'message': message,
      'is_resolved': isResolved,
      'created_at': createdAt.toIso8601String(),
    };
  }
}