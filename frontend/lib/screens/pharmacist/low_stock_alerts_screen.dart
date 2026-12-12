import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/supabase_client.dart';
import '../../core/auth/auth_provider.dart';
import '../../models/stock_alert.dart';
import '../../models/inventory.dart';
import '../../widgets/alert_badge.dart';
import '../../widgets/themed_card.dart';

class LowStockAlertsScreen extends StatefulWidget {
  const LowStockAlertsScreen({super.key});

  @override
  State<LowStockAlertsScreen> createState() => _LowStockAlertsScreenState();
}

class _LowStockAlertsScreenState extends State<LowStockAlertsScreen> {
  List<StockAlert> _alerts = [];
  bool _isLoading = true;
  bool _showResolved = false;

  @override
  void initState() {
    super.initState();
    _loadAlerts();
  }

  Future<void> _loadAlerts() async {
    final auth = context.read<AuthProvider>();
    final pharmacyId = auth.userProfile?.pharmacyId;
    if (pharmacyId == null) return;

    try {
      final data = await SupabaseApi.getAlerts(
        pharmacyId: pharmacyId,
        type: AlertType.lowStock,
        resolved: _showResolved,
      );
      if (mounted) {
        setState(() {
          _alerts = data;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to load alerts: $e')));
      }
    }
  }

  Future<void> _resolveAlert(String alertId) async {
    try {
      await SupabaseApi.resolveAlert(alertId);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Alert resolved')));
        _loadAlerts();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to resolve alert: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Low Stock Alerts'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadAlerts,
          ),
          PopupMenuButton<bool>(
            initialValue: _showResolved,
            onSelected: (value) {
              setState(() => _showResolved = value);
              _loadAlerts();
            },
            itemBuilder: (context) => [
              const PopupMenuItem(value: false, child: Text('Unresolved Only')),
              const PopupMenuItem(value: true, child: Text('Show Resolved')),
            ],
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: Center(
                child: Text(_showResolved ? 'All' : 'Active', style: theme.textTheme.bodyMedium),
              ),
            ),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _alerts.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(_showResolved ? Icons.history : Icons.check_circle_outline, size: 64, color: theme.colorScheme.secondary),
                      const SizedBox(height: 16),
                      Text(_showResolved ? 'No resolved alerts' : 'No active low stock alerts'),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _alerts.length,
                  itemBuilder: (context, index) {
                    final alert = _alerts[index];
                    final medicine = alert.inventory?.medicine;

                    return ThemedCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                width: 48,
                                height: 48,
                                decoration: BoxDecoration(
                                  color: theme.colorScheme.error.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(Icons.warning_amber, color: theme.colorScheme.error),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      medicine?.brandName ?? 'Unknown Medicine',
                                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600),
                                    ),
                                    Text(
                                      medicine?.genericName ?? '',
                                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.textTheme.bodySmall?.color),
                                    ),
                                  ],
                                ),
                              ),
                              AlertBadge(label: 'LOW STOCK', type: AlertType.lowStock),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Text(alert.message, style: theme.textTheme.bodyMedium),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              Expanded(
                                child: _InfoItem(
                                  label: 'Current Stock',
                                  value: '${alert.inventory?.quantityOnHand ?? 0}',
                                  icon: Icons.inventory,
                                ),
                              ),
                              Expanded(
                                child: _InfoItem(
                                  label: 'Threshold',
                                  value: '${alert.inventory?.lowStockThreshold ?? 0}',
                                  icon: Icons.trending_down,
                                ),
                              ),
                              Expanded(
                                child: _InfoItem(
                                  label: 'Form',
                                  value: medicine?.form ?? 'N/A',
                                  icon: Icons.medication,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              if (!alert.isResolved)
                                TextButton.icon(
                                  icon: const Icon(Icons.check),
                                  label: const Text('Resolve'),
                                  onPressed: () => _resolveAlert(alert.id),
                                ),
                              if (alert.isResolved)
                                Chip(
                                  label: Text('Resolved', style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.secondary)),
                                  backgroundColor: theme.colorScheme.secondary.withOpacity(0.1),
                                ),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
    );
  }
}

class _InfoItem extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;

  const _InfoItem({required this.label, required this.value, required this.icon});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, size: 16, color: theme.textTheme.bodySmall?.color),
            const SizedBox(width: 4),
            Text(label, style: theme.textTheme.bodySmall?.copyWith(color: theme.textTheme.bodySmall?.color)),
          ],
        ),
        const SizedBox(height: 4),
        Text(value, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600)),
      ],
    );
  }
}