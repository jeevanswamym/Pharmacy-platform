enum PharmacistRole { admin, pharmacist, assistant }

class Pharmacist {
  final String id;
  final String pharmacyId;
  final String fullName;
  final String licenseNumber;
  final String email;
  final PharmacistRole role;
  final DateTime createdAt;
  final Pharmacy? pharmacy;

  Pharmacist({
    required this.id,
    required this.pharmacyId,
    required this.fullName,
    required this.licenseNumber,
    required this.email,
    required this.role,
    required this.createdAt,
    this.pharmacy,
  });

  factory Pharmacist.fromJson(Map<String, dynamic> json) {
    return Pharmacist(
      id: json['id'],
      pharmacyId: json['pharmacyId'] ?? json['pharmacy_id'],
      fullName: json['fullName'] ?? json['full_name'],
      licenseNumber: json['licenseNumber'] ?? json['license_number'],
      email: json['email'],
      role: PharmacistRole.values.firstWhere(
        (e) => e.name.toUpperCase() == (json['role']?.toString().toUpperCase() ?? 'PHARMACIST'),
        orElse: () => PharmacistRole.pharmacist,
      ),
      createdAt: DateTime.parse(json['createdAt'] ?? json['created_at']),
      pharmacy: json['pharmacy'] != null ? Pharmacy.fromJson(json['pharmacy']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'pharmacy_id': pharmacyId,
      'full_name': fullName,
      'license_number': licenseNumber,
      'email': email,
      'role': role.name.toUpperCase(),
      'created_at': createdAt.toIso8601String(),
    };
  }
}