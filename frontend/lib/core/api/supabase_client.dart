import 'package:supabase_flutter/supabase_flutter.dart';
import '../../models/medicine.dart';
import '../../models/pharmacy.dart';
import '../../models/inventory.dart';
import '../../models/batch.dart';
import '../../models/stock_alert.dart';
import '../../models/auth.dart';

class SupabaseApi {
  static SupabaseClient get _client => Supabase.instance.client;

  static Future<void> init({
    required String url,
    required String anonKey,
  }) async {
    await Supabase.initialize(url: url, anonKey: anonKey);
  }

  // ===== AUTH =====
  static Future<AuthTokens> login(String email, String password) async {
    final res = await _client.auth.signInWithPassword(
      email: email,
      password: password,
    );
    if (res.user == null || res.session == null) {
      throw Exception('Invalid credentials');
    }
    final meta = res.user!.userMetadata;
    return AuthTokens(
      accessToken: res.session!.accessToken,
      userType: meta['role'] ?? 'customer',
      user: {
        'id': res.user!.id,
        'email': res.user!.email,
        'full_name': meta['full_name'],
        'role': meta['role'] ?? 'customer',
        'pharmacy_id': meta['pharmacy_id'],
        'license_number': meta['license_number'],
      },
    );
  }

  static Future<void> logout() => _client.auth.signOut();

  static User? get currentUser => _client.auth.currentUser;
  static Stream<AuthState> get authChanges => _client.auth.onAuthStateChange;

  // ===== MEDICINES =====
  static Future<List<Medicine>> searchMedicines(String query) async {
    if (query.length < 2) return [];
    final res = await _client
        .from('medicines')
        .select()
        .or('brand_name.ilike.%$query%,generic_name.ilike.%$query%,manufacturer.ilike.%$query%')
        .order('generic_name')
        .limit(20);
    return (res as List).map((j) => Medicine.fromJson(j)).toList();
  }

  // ===== PHARMACIES =====
  static Future<List<Pharmacy>> findNearby({
    required double lat,
    required double lng,
    double radiusKm = 10,
    String? medicineId,
  }) async {
    final res = await _client
        .from('pharmacies')
        .select()
        .eq('is_active', true);

    var pharmacies = (res as List).map((j) => Pharmacy.fromJson(j)).toList();

    pharmacies = pharmacies.where((p) {
      final d = _haversine(lat, lng, p.latitude, p.longitude);
      p.distance = d;
      return d <= radiusKm;
    }).toList();

    pharmacies.sort((a, b) => (a.distance ?? 0).compareTo(b.distance ?? 0));

    if (medicineId != null) {
      final inv = await _client
          .from('inventory')
          .select('pharmacy_id')
          .eq('medicine_id', medicineId)
          .gt('quantity_on_hand', 0);
      final ids = (inv as List).map((j) => j['pharmacy_id'] as String).toSet();
      pharmacies = pharmacies.where((p) => ids.contains(p.id)).toList();
    }
    return pharmacies;
  }

  static Future<List<Inventory>> getPharmacyStock(String pharmacyId, {String? medicineId}) async {
    var q = _client
        .from('inventory')
        .select('*, medicine:medicines(*)')
        .eq('pharmacy_id', pharmacyId);
    if (medicineId != null) q = q.eq('medicine_id', medicineId);
    final res = await q;
    return (res as List).map((j) => Inventory.fromJson(j)).toList();
  }

  // ===== PHARMACIST INVENTORY =====
  static Future<List<Inventory>> getInventory(String pharmacyId) async {
    final res = await _client
        .from('inventory')
        .select('*, medicine:medicines(*), batches(*)')
        .eq('pharmacy_id', pharmacyId)
        .order('medicine.generic_name');
    return (res as List).map((j) => Inventory.fromJson(j)).toList();
  }

  static Future<Batch> createBatch({
    required String inventoryId,
    required String batchNumber,
    required int quantity,
    required String expiryDate,
  }) async {
    final inv = await _client
        .from('inventory')
        .select('pharmacy_id')
        .eq('id', inventoryId)
        .single();
    final pharmacyId = inv['pharmacy_id'] as String;

    final res = await _client.from('batches').insert({
      'inventory_id': inventoryId,
      'batch_number': batchNumber,
      'quantity': quantity,
      'expiry_date': expiryDate,
    }).select().single();

    await _client.rpc('increment_inventory', params: {'inv_id': inventoryId, 'qty': quantity});
    return Batch.fromJson(res);
  }

  static Future<Batch> updateBatch({
    required String batchId,
    String? batchNumber,
    int? quantity,
    String? expiryDate,
  }) async {
    final updates = <String, dynamic>{};
    if (batchNumber != null) updates['batch_number'] = batchNumber;
    if (quantity != null) updates['quantity'] = quantity;
    if (expiryDate != null) updates['expiry_date'] = expiryDate;

    final res = await _client
        .from('batches')
        .update(updates)
        .eq('id', batchId)
        .select()
        .single();
    return Batch.fromJson(res);
  }

  // ===== ALERTS =====
  static Future<List<StockAlert>> getAlerts({
    required String pharmacyId,
    AlertType? type,
    bool? resolved,
  }) async {
    var q = _client
        .from('stock_alerts')
        .select('*, inventory:medicines(*)')
        .eq('pharmacy_id', pharmacyId)
        .order('created_at', ascending: false);
    if (type != null) q = q.eq('alert_type', type.name.toUpperCase());
    if (resolved != null) q = q.eq('is_resolved', resolved);
    final res = await q;
    return (res as List).map((j) => StockAlert.fromJson(j)).toList();
  }

  static Future<void> resolveAlert(String id) async {
    await _client.from('stock_alerts').update({'is_resolved': true}).eq('id', id);
  }

  static Future<Map<String, int>> getAlertSummary(String pharmacyId) async {
    final ls = await _client.from('stock_alerts')
        .select('id', const FetchOptions(count: CountOption.exact))
        .eq('pharmacy_id', pharmacyId)
        .eq('alert_type', 'LOW_STOCK')
        .eq('is_resolved', false);
    final ex = await _client.from('stock_alerts')
        .select('id', const FetchOptions(count: CountOption.exact))
        .eq('pharmacy_id', pharmacyId)
        .eq('alert_type', 'EXPIRY')
        .eq('is_resolved', false);
    return {'lowStock': ls.count, 'expiry': ex.count};
  }

  static Future<void> checkExpiryAlerts(String pharmacyId) async {
    await _client.rpc('check_expiry_alerts', params: {'p_pharmacy_id': pharmacyId});
  }

  // ===== HELPERS =====
  static double _haversine(double lat1, double lon1, double lat2, double lon2) {
    const R = 6371.0;
    double toRad(double d) => d * 3.141592653589793 / 180;
    final dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
    final a = sin(dLat/2)*sin(dLat/2) + cos(toRad(lat1))*cos(toRad(lat2))*sin(dLon/2)*sin(dLon/2);
    return R * 2 * asin(sqrt(a));
  }
}