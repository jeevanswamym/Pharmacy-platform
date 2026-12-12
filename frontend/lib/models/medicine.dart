class Medicine {
  final String id;
  final String brandName;
  final String genericName;
  final String? manufacturer;
  final String? form;
  final String? strength;
  final bool requiresRx;
  final DateTime createdAt;

  Medicine({
    required this.id,
    required this.brandName,
    required this.genericName,
    this.manufacturer,
    this.form,
    this.strength,
    required this.requiresRx,
    required this.createdAt,
  });

  factory Medicine.fromJson(Map<String, dynamic> json) {
    return Medicine(
      id: json['id'],
      brandName: json['brandName'] ?? json['brand_name'],
      genericName: json['genericName'] ?? json['generic_name'],
      manufacturer: json['manufacturer'],
      form: json['form'],
      strength: json['strength'],
      requiresRx: json['requiresRx'] ?? json['requires_rx'] ?? false,
      createdAt: DateTime.parse(json['createdAt'] ?? json['created_at']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'brand_name': brandName,
      'generic_name': genericName,
      'manufacturer': manufacturer,
      'form': form,
      'strength': strength,
      'requires_rx': requiresRx,
      'created_at': createdAt.toIso8601String(),
    };
  }

  String get displayName => '$brandName ($genericName)${strength != null ? ' $strength' : ''}';
}