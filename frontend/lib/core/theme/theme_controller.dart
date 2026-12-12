import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'glacier_mint_theme.dart';
import 'warm_porcelain_theme.dart';

enum AppThemeMode {
  glacierMint,
  warmPorcelain,
}

class ThemeController extends ChangeNotifier {
  AppThemeMode _currentMode = AppThemeMode.glacierMint;

  AppThemeMode get currentMode => _currentMode;

  ThemeData get currentTheme {
    switch (_currentMode) {
      case AppThemeMode.glacierMint:
        return glacierMintTheme();
      case AppThemeMode.warmPorcelain:
        return warmPorcelainTheme();
    }
  }

  void setTheme(AppThemeMode mode) {
    if (_currentMode != mode) {
      _currentMode = mode;
      notifyListeners();
    }
  }

  void setCustomerTheme() => setTheme(AppThemeMode.glacierMint);
  void setPharmacistTheme() => setTheme(AppThemeMode.warmPorcelain);

  bool get isCustomerTheme => _currentMode == AppThemeMode.glacierMint;
  bool get isPharmacistTheme => _currentMode == AppThemeMode.warmPorcelain;
}

ThemeData getCurrentTheme(BuildContext context) {
  return context.watch<ThemeController>().currentTheme;
}