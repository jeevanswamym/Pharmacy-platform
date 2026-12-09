import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../api/supabase_client.dart';
import '../models/auth.dart';
import '../theme/theme_controller.dart';

class AuthProvider extends ChangeNotifier {
  AuthTokens? _tokens;
  UserProfile? _userProfile;
  bool _isLoading = false;
  String? _error;

  static const _storage = FlutterSecureStorage();

  AuthTokens? get tokens => _tokens;
  UserProfile? get userProfile => _userProfile;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _tokens != null;
  bool get isCustomer => _userProfile?.role == 'customer';
  bool get isPharmacist => _userProfile?.role != 'customer';

  Future<void> initialize() async {
    final token = await _storage.read(key: 'access_token');
    final user = SupabaseApi.currentUser;

    if (token != null && user != null) {
      try {
        final meta = user.userMetadata;
        _userProfile = UserProfile(
          id: user.id,
          fullName: meta['full_name'] ?? '',
          email: user.email ?? '',
          phone: meta['phone'],
          licenseNumber: meta['license_number'],
          pharmacyId: meta['pharmacy_id'],
          pharmacyName: meta['pharmacy_name'],
          role: meta['role'] ?? 'customer',
        );
        _tokens = AuthTokens(
          accessToken: token,
          userType: _userProfile!.role,
          user: _userProfile!.toJson(),
        );
      } catch (e) {
        await logout();
      }
    }
    notifyListeners();

    // Listen for auth changes
    SupabaseApi.authChanges.listen((state) {
      if (state.event == AuthChangeEvent.signedOut) {
        _tokens = null;
        _userProfile = null;
        _storage.delete(key: 'access_token');
        notifyListeners();
      }
    });
  }

  Future<void> loginCustomer(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final tokens = await SupabaseApi.login(email, password);
      if (tokens.userType != 'customer') {
        throw Exception('Not a customer account');
      }
      _tokens = tokens;
      await _storage.write(key: 'access_token', value: tokens.accessToken);
      _userProfile = UserProfile.fromJson(tokens.user);
      notifyListeners();
    } catch (e) {
      _error = e.toString().replaceFirst('Exception: ', '');
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loginPharmacist(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final tokens = await SupabaseApi.login(email, password);
      if (tokens.userType == 'customer') {
        throw Exception('Not a pharmacist account');
      }
      _tokens = tokens;
      await _storage.write(key: 'access_token', value: tokens.accessToken);
      _userProfile = UserProfile.fromJson(tokens.user);
      notifyListeners();
    } catch (e) {
      _error = e.toString().replaceFirst('Exception: ', '');
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> registerCustomer({
    required String fullName,
    required String email,
    required String phone,
    required String password,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      // Supabase handles registration via Auth UI or you can use signUp
      // For now, redirect to login - registration requires email confirmation
      throw Exception('Registration not implemented. Use Supabase Auth UI or enable email signup in Supabase dashboard.');
    } catch (e) {
      _error = e.toString().replaceFirst('Exception: ', '');
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    await SupabaseApi.logout();
    _tokens = null;
    _userProfile = null;
    await _storage.delete(key: 'access_token');
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}

class AuthGuard extends StatelessWidget {
  final Widget child;
  final bool requirePharmacist;
  final Widget? fallback;

  const AuthGuard({
    super.key,
    required this.child,
    this.requirePharmacist = false,
    this.fallback,
  });

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final themeController = context.watch<ThemeController>();

    if (auth.isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (!auth.isAuthenticated) {
      return fallback ?? const SizedBox.shrink();
    }

    if (requirePharmacist && !auth.isPharmacist) {
      return fallback ?? const SizedBox.shrink();
    }

    if (!requirePharmacist && auth.isPharmacist) {
      return fallback ?? const SizedBox.shrink();
    }

    if (auth.isCustomer) {
      themeController.setCustomerTheme();
    } else if (auth.isPharmacist) {
      themeController.setPharmacistTheme();
    }

    return child;
  }
}