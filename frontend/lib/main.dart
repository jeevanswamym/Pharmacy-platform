import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/api/supabase_client.dart';
import 'core/auth/auth_provider.dart';
import 'core/theme/theme_controller.dart';
import 'screens/auth/customer_login_screen.dart';
import 'screens/auth/pharmacist_login_screen.dart';
import 'screens/customer/medicine_search_screen.dart';
import 'screens/pharmacist/dashboard_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Supabase
  await SupabaseApi.init(
    url: const String.fromEnvironment('SUPABASE_URL', defaultValue: 'https://YOUR_PROJECT.supabase.co'),
    anonKey: const String.fromEnvironment('SUPABASE_ANON_KEY', defaultValue: 'YOUR_ANON_KEY'),
  );

  runApp(const PharmacyApp());
}

class PharmacyApp extends StatelessWidget {
  const PharmacyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => ThemeController()),
        ChangeNotifierProvider(create: (_) => AuthProvider()..initialize()),
      ],
      child: Consumer<ThemeController>(
        builder: (context, themeController, _) {
          return MaterialApp(
            title: 'Pharmacy Platform',
            debugShowCheckedModeBanner: false,
            theme: themeController.currentTheme,
            initialRoute: '/customer/login',
            routes: {
              '/customer/login': (_) => const CustomerLoginScreen(),
              '/pharmacist/login': (_) => const PharmacistLoginScreen(),
              '/customer/home': (_) => const CustomerHomeWrapper(),
              '/pharmacist/dashboard': (_) => const PharmacistDashboardWrapper(),
            },
          );
        },
      ),
    );
  }
}

class CustomerHomeWrapper extends StatelessWidget {
  const CustomerHomeWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (context, auth, _) {
        return Consumer<ThemeController>(
          builder: (context, themeController, _) {
            if (auth.isLoading) {
              return const Scaffold(body: Center(child: CircularProgressIndicator()));
            }
            if (!auth.isAuthenticated || auth.isPharmacist) {
              return const CustomerLoginScreen();
            }
            themeController.setCustomerTheme();
            return const MedicineSearchScreen();
          },
        );
      },
    );
  }
}

class PharmacistDashboardWrapper extends StatelessWidget {
  const PharmacistDashboardWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (context, auth, _) {
        return Consumer<ThemeController>(
          builder: (context, themeController, _) {
            if (auth.isLoading) {
              return const Scaffold(body: Center(child: CircularProgressIndicator()));
            }
            if (!auth.isAuthenticated || auth.isCustomer) {
              return const PharmacistLoginScreen();
            }
            themeController.setPharmacistTheme();
            return const PharmacistDashboardScreen();
          },
        );
      },
    );
  }
}