class AuthTokens {
  final String accessToken;
  final String userType;
  final Map<String, dynamic> user;

  AuthTokens({
    required this.accessToken,
    required this.userType,
    required this.user,
  });

  factory AuthTokens.fromJson(Map<String, dynamic> json) {
    return AuthTokens(
      accessToken: json['access_token'],
      userType: json['user']['role'] ?? 'customer',
      user: json['user'],
    );
  }
}

class UserProfile {
  final String id;
  final String fullName;
  final String email;
  final String? phone;
  final String? licenseNumber;
  final String? pharmacyId;
  final String? pharmacyName;
  final String role;

  UserProfile({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
    this.licenseNumber,
    this.pharmacyId,
    this.pharmacyName,
    required this.role,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'],
      fullName: json['fullName'] ?? json['full_name'],
      email: json['email'],
      phone: json['phone'],
      licenseNumber: json['licenseNumber'] ?? json['license_number'],
      pharmacyId: json['pharmacyId'] ?? json['pharmacy_id'],
      pharmacyName: json['pharmacyName'] ?? json['pharmacy_name'],
      role: json['role'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'full_name': fullName,
      'email': email,
      'phone': phone,
      'license_number': licenseNumber,
      'pharmacy_id': pharmacyId,
      'pharmacy_name': pharmacyName,
      'role': role,
    };
  }
}