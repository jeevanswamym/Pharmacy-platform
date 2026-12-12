import 'medicine.dart';
import 'pharmacy.dart';

class Inventory {
  final String id;
  final String pharmacyId;
  final String medicineId;
  final int quantityOnHand;
  final int lowStockThreshold;
  final DateTime createdAt;
  final DateTime updatedAt;
  final Medicine? medicine;
  final Pharmacy? pharmacy;
  final List<Batch> batches;

  Inventory({
    required this.id,
    required this.pharmacyId,
    required this.medicineId,
    required this.quantityOnHand,
    required this.lowStockThreshold,
    required this.createdAt,
    required this.updatedAt,
    this.medicine,
    this.pharmacy,
    this.batches = const [],
  });

  factory Inventory.fromJson(Map<String, dynamic> json) {
    return Inventory(
      id: json['id'],
      pharmacyId: json['pharmacyId'] ?? json['pharmacy_id'],
      medicineId: json['medicineId'] ?? json['medicine_id'],
      quantityOnHand: json['quantityOnHand'] ?? json['quantity_on_hand'] ?? 0,
      lowStockThreshold: json['lowStockThreshold'] ?? json['low_stock_threshold'] ?? 10,
      createdAt: DateTime.parse(json['createdAt'] ?? json['created_at']),
      updatedAt: DateTime.parse(json['updatedAt'] ?? json['updated_at']),
      medicine: json['medicine'] != null ? Medicine.fromJson(json['medicine']) : null,
      pharmacy: json['pharmacy'] != null ? Pharmacy.fromJson(json['pharmacy']) : null,
      batches: (json['batches'] as List<dynamic>?)
          ?.map((b) => Batch.fromJson(b))
          .toList() ??
          [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'pharmacy_id': pharmacyId,
      'medicine_id': medicineId,
      'quantity_on_hand': quantityOnHand,
      'low_stock_threshold': lowStockThreshold,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  bool get isLowStock => quantityOnHand < lowStockThreshold;
  bool get isInStock => quantityOnHand > 0;
}