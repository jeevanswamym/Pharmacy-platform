import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../api/api_client.dart';
import '../models/auth.dart';
import '../theme/theme_controller.dart';

class AuthProvider extends ChangeNotifier {
  AuthTokens? _tokens;
  UserProfile? _userProfile;
  bool _isLoading = false;
  String? _error;

  AuthTokens? get tokens => _tokens;
  UserProfile? get userProfile => _userProfile;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _tokens != null;
  bool get isCustomer => _userProfile?.role == 'customer';
  bool get isPharmacist => _userProfile?.role != 'customer';

  Future<void> initialize() async {
    final token = await ApiClient.getToken();
    if (token != null) {
      try {
        if (await _isCustomerToken(token)) {
          _userProfile = await ApiClient.getCustomerProfile();
        } else {
          _userProfile = await ApiClient.getPharmacistProfile();
        }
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
  }

  Future<bool> _isCustomerToken(String token) async {
    try {
      await ApiClient.getCustomerProfile();
      return true;
    } catch (e) {
      return false;
    }
  }

  Future<void> loginCustomer(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final tokens = await ApiClient.loginCustomer(email, password);
      _tokens = tokens;
      await ApiClient.setToken(tokens.accessToken);
      _userProfile = await ApiClient.getCustomerProfile();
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
      final tokens = await ApiClient.loginPharmacist(email, password);
      _tokens = tokens;
      await ApiClient.setToken(tokens.accessToken);
      _userProfile = await ApiClient.getPharmacistProfile();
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
      final tokens = await ApiClient.registerCustomer(
        fullName: fullName,
        email: email,
        phone: phone,
        password: password,
      );
      _tokens = tokens;
      await ApiClient.setToken(tokens.accessToken);
      _userProfile = await ApiClient.getCustomerProfile();
      notifyListeners();
    } catch (e) {
      _error = e.toString().replaceFirst('Exception: ', '');
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    _tokens = null;
    _userProfile = null;
    await ApiClient.clearToken();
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