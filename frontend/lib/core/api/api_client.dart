import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../models/auth.dart';

class ApiClient {
  static const String baseUrl = 'https://pharmacy-platform-8lxy.vercel.app/';
  static const _storage = FlutterSecureStorage();

  static Future<String?> getToken() async {
    return await _storage.read(key: 'access_token');
  }

  static Future<void> setToken(String token) async {
    await _storage.write(key: 'access_token', value: token);
  }

  static Future<void> clearToken() async {
    await _storage.delete(key: 'access_token');
  }

  static Map<String, String> get _headers => {
    'Content-Type': 'application/json',
  };

  static Map<String, String> _authHeaders(String token) => {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer $token',
  };

  static Future<http.Response> _request(
    String method,
    String endpoint, {
    Map<String, dynamic>? body,
    Map<String, String>? headers,
  }) async {
    final url = Uri.parse('$baseUrl$endpoint');
    final token = await getToken();
    final requestHeaders = headers ?? (token != null ? _authHeaders(token) : _headers);

    http.Response response;
    switch (method) {
      case 'GET':
        response = await http.get(url, headers: requestHeaders);
        break;
      case 'POST':
        response = await http.post(url, headers: requestHeaders, body: jsonEncode(body));
        break;
      case 'PUT':
        response = await http.put(url, headers: requestHeaders, body: jsonEncode(body));
        break;
      case 'PATCH':
        response = await http.patch(url, headers: requestHeaders, body: jsonEncode(body));
        break;
      case 'DELETE':
        response = await http.delete(url, headers: requestHeaders);
        break;
      default:
        throw Exception('Unsupported HTTP method: $method');
    }

    if (response.statusCode == 401) {
      await clearToken();
      throw Exception('Unauthorized - please login again');
    }

    return response;
  }

  static Future<T> get<T>(String endpoint, T Function(dynamic) fromJson) async {
    final response = await _request('GET', endpoint);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return fromJson(jsonDecode(response.body));
    }
    throw Exception('GET $endpoint failed: ${response.statusCode} ${response.body}');
  }

  static Future<T> post<T>(String endpoint, Map<String, dynamic> body, T Function(dynamic) fromJson) async {
    final response = await _request('POST', endpoint, body: body);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return fromJson(jsonDecode(response.body));
    }
    throw Exception('POST $endpoint failed: ${response.statusCode} ${response.body}');
  }

  static Future<T> patch<T>(String endpoint, Map<String, dynamic> body, T Function(dynamic) fromJson) async {
    final response = await _request('PATCH', endpoint, body: body);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return fromJson(jsonDecode(response.body));
    }
    throw Exception('PATCH $endpoint failed: ${response.statusCode} ${response.body}');
  }

  static Future<void> delete(String endpoint) async {
    final response = await _request('DELETE', endpoint);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return;
    }
    throw Exception('DELETE $endpoint failed: ${response.statusCode} ${response.body}');
  }

  // Auth endpoints
  static Future<AuthTokens> loginCustomer(String email, String password) {
    return post('/auth/customer/login', {'email': email, 'password': password}, AuthTokens.fromJson);
  }

  static Future<AuthTokens> registerCustomer({
    required String fullName,
    required String email,
    required String phone,
    required String password,
  }) {
    return post('/auth/customer/register', {
      'full_name': fullName,
      'email': email,
      'phone': phone,
      'password': password,
    }, AuthTokens.fromJson);
  }

  static Future<AuthTokens> loginPharmacist(String email, String password) {
    return post('/auth/pharmacist/login', {'email': email, 'password': password}, AuthTokens.fromJson);
  }

  static Future<UserProfile> getCustomerProfile() {
    return get('/auth/customer/me', UserProfile.fromJson);
  }

  static Future<UserProfile> getPharmacistProfile() {
    return get('/auth/pharmacist/me', UserProfile.fromJson);
  }

  // Medicines
  static Future<List<dynamic>> searchMedicines(String query) {
    return get('/medicines/search?q=${Uri.encodeComponent(query)}', (json) => json as List<dynamic>);
  }

  // Pharmacies
  static Future<List<dynamic>> findNearbyPharmacies({
    required double lat,
    required double lng,
    double radius = 10,
    String? medicineId,
  }) {
    String endpoint = '/pharmacies/nearby?lat=$lat&lng=$lng&radius=$radius';
    if (medicineId != null) {
      endpoint += '&medicineId=$medicineId';
    }
    return get(endpoint, (json) => json as List<dynamic>);
  }

  static Future<List<dynamic>> getPharmacyStock(String pharmacyId, {String? medicineId}) {
    String endpoint = '/pharmacies/$pharmacyId/stock';
    if (medicineId != null) {
      endpoint += '?medicineId=$medicineId';
    }
    return get(endpoint, (json) => json as List<dynamic>);
  }

  // Pharmacist inventory
  static Future<List<dynamic>> getPharmacistInventory() {
    return get('/pharmacist/inventory', (json) => json as List<dynamic>);
  }

  static Future<dynamic> createBatch(Map<String, dynamic> body) {
    return post('/pharmacist/inventory/batch', body, (json) => json);
  }

  static Future<dynamic> updateBatch(String batchId, Map<String, dynamic> body) {
    return patch('/pharmacist/inventory/batch/$batchId', body, (json) => json);
  }

  // Alerts
  static Future<List<dynamic>> getAlerts({
    AlertType? type,
    bool? resolved,
  }) {
    String endpoint = '/pharmacist/alerts';
    final params = <String>[];
    if (type != null) {
      params.add('type=${type.name.toUpperCase()}');
    }
    if (resolved != null) {
      params.add('resolved=$resolved');
    }
    if (params.isNotEmpty) {
      endpoint += '?${params.join('&')}';
    }
    return get(endpoint, (json) => json as List<dynamic>);
  }

  static Future<dynamic> getAlertSummary() {
    return get('/pharmacist/alerts/summary', (json) => json);
  }

  static Future<dynamic> resolveAlert(String alertId) {
    return patch('/pharmacist/alerts/$alertId/resolve', {}, (json) => json);
  }

  static Future<dynamic> checkExpiry({int days = 30}) {
    return get('/pharmacist/inventory/expiry/check?days=$days', (json) => json);
  }
}