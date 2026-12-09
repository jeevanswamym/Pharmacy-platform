import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/auth/auth_provider.dart';
import '../../models/inventory.dart';
import '../../models/stock_alert.dart';
import '../../widgets/alert_badge.dart';
import '../../widgets/themed_card.dart';
import 'stock_management_screen.dart';
import 'expiry_monitor_screen.dart';
import 'low_stock_alerts_screen.dart';

class PharmacistDashboardScreen extends StatefulWidget {
  const PharmacistDashboardScreen({super.key});

  @override
  State<PharmacistDashboardScreen> createState() => _PharmacistDashboardScreenState();
}

class _PharmacistDashboardScreenState extends State<PharmacistDashboardScreen> {
  int _lowStockCount = 0;
  int _expiryCount = 0;
  int _totalItems = 0;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    try {
      final [inventory, alerts] = await Future.wait([
        ApiClient.getPharmacistInventory(),
        ApiClient.getAlertSummary(),
      ]);

      if (mounted) {
        final items = inventory.map((json) => Inventory.fromJson(json)).toList();
        setState(() {
          _totalItems = items.length;
          _lowStockCount = items.where((i) => i.isLowStock).length;
          _expiryCount = alerts['expiry'] ?? 0;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(
        title: Text('Dashboard - ${auth.userProfile?.pharmacyName ?? 'Pharmacy'}'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadDashboard,
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => auth.logout(),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadDashboard,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Overview',
                      style: theme.textTheme.displaySmall?.copyWith(fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: _StatCard(
                            title: 'Total Items',
                            value: '$_totalItems',
                            icon: Icons.inventory,
                            color: theme.colorScheme.primary,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _StatCard(
                            title: 'Low Stock',
                            value: '$_lowStockCount',
                            icon: Icons.warning_amber,
                            color: theme.colorScheme.error,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: _StatCard(
                            title: 'Expiring Soon',
                            value: '$_expiryCount',
                            icon: Icons.schedule,
                            color: theme.extension<_ThemeColors>()?.warning ?? theme.colorScheme.primary,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _StatCard(
                            title: 'In Stock',
                            value: '${_totalItems - _lowStockCount}',
                            icon: Icons.check_circle,
                            color: theme.colorScheme.secondary,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    Text(
                      'Quick Actions',
                      style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 16),
                    GridView.count(
                      crossAxisCount: 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 1.2,
                      children: [
                        _ActionCard(
                          title: 'Stock Management',
                          subtitle: 'View & update inventory',
                          icon: Icons.inventory_2,
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(builder: (_) => const StockManagementScreen()),
                          ),
                        ),
                        _ActionCard(
                          title: 'Expiry Monitor',
                          subtitle: 'Check expiring batches',
                          icon: Icons.schedule,
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(builder: (_) => const ExpiryMonitorScreen()),
                          ),
                        ),
                        _ActionCard(
                          title: 'Low Stock Alerts',
                          subtitle: 'Resolve stock alerts',
                          icon: Icons.warning_amber,
                          onTap: () => Navigator.push(
                            context,
                            MaterialPageRoute(builder: (_) => const LowStockAlertsScreen()),
                          ),
                        ),
                        _ActionCard(
                          title: 'Add New Batch',
                          subtitle: 'Record new inventory batch',
                          icon: Icons.add_box,
                          onTap: () => _showAddBatchDialog(),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
    );
  }

  void _showAddBatchDialog() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const StockManagementScreen(initialTab: 1)),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;

  const _StatCard({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ThemedCard(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(height: 12),
          Text(value, style: theme.textTheme.displayMedium?.copyWith(fontWeight: FontWeight.w700)),
          Text(title, style: theme.textTheme.bodyMedium?.copyWith(color: theme.textTheme.bodySmall?.color)),
        ],
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;
  final VoidCallback onTap;

  const _ActionCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ThemedCard(
      onTap: onTap,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: theme.colorScheme.primaryContainer,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(icon, color: theme.colorScheme.primary, size: 28),
          ),
          const SizedBox(height: 12),
          Text(title, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600), textAlign: TextAlign.center),
          const SizedBox(height: 4),
          Text(subtitle, style: theme.textTheme.bodySmall?.copyWith(color: theme.textTheme.bodySmall?.color), textAlign: TextAlign.center),
        ],
      ),
    );
  }
}

abstract class _ThemeColors extends ThemeExtension<_ThemeColors> {
  Color? get warning;
}