import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/supabase_client.dart';
import '../../core/auth/auth_provider.dart';
import '../../models/batch.dart';
import '../../models/inventory.dart';
import '../../widgets/alert_badge.dart';
import '../../widgets/themed_card.dart';

class ExpiryMonitorScreen extends StatefulWidget {
  const ExpiryMonitorScreen({super.key});

  @override
  State<ExpiryMonitorScreen> createState() => _ExpiryMonitorScreenState();
}

class _ExpiryMonitorScreenState extends State<ExpiryMonitorScreen> {
  List<Batch> _expiringBatches = [];
  bool _isLoading = true;
  int _daysAhead = 30;

  @override
  void initState() {
    super.initState();
    _loadExpiringBatches();
  }

  Future<void> _loadExpiringBatches() async {
    final auth = context.read<AuthProvider>();
    final pharmacyId = auth.userProfile?.pharmacyId;
    if (pharmacyId == null) return;

    try {
      await SupabaseApi.checkExpiryAlerts(pharmacyId);
      final data = await SupabaseApi.getAlerts(
        pharmacyId: pharmacyId,
        type: AlertType.expiry,
        resolved: false,
      );

      if (mounted) {
        final batches = <Batch>[];
        for (final alert in data) {
          if (alert.inventory?.batches != null) {
            for (final batch in alert.inventory!.batches) {
              if (batch.daysUntilExpiry <= _daysAhead) {
                batches.add(batch);
              }
            }
          }
        }
        batches.sort((a, b) => a.expiryDate.compareTo(b.expiryDate));
        setState(() {
          _expiringBatches = batches;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to load expiring batches: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Expiry Monitor'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadExpiringBatches,
          ),
          PopupMenuButton<int>(
            initialValue: _daysAhead,
            onSelected: (value) {
              setState(() => _daysAhead = value);
              _loadExpiringBatches();
            },
            itemBuilder: (context) => [
              const PopupMenuItem(value: 7, child: Text('Next 7 days')),
              const PopupMenuItem(value: 14, child: Text('Next 14 days')),
              const PopupMenuItem(value: 30, child: Text('Next 30 days')),
              const PopupMenuItem(value: 60, child: Text('Next 60 days')),
              const PopupMenuItem(value: 90, child: Text('Next 90 days')),
            ],
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: Center(
                child: Text('$_daysAhead days', style: theme.textTheme.bodyMedium),
              ),
            ),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _expiringBatches.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.check_circle_outline, size: 64, color: theme.colorScheme.secondary),
                      const SizedBox(height: 16),
                      Text('No expiring batches in the next $_daysAhead days'),
                    ],
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _expiringBatches.length,
                  itemBuilder: (context, index) {
                    final batch = _expiringBatches[index];
                    final isExpired = batch.isExpired;
                    final isExpiring = batch.isExpiringSoon;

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
                                  color: isExpired
                                      ? theme.colorScheme.error.withOpacity(0.1)
                                      : theme.colorScheme.primary.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  isExpired ? Icons.error : Icons.schedule,
                                  color: isExpired ? theme.colorScheme.error : theme.colorScheme.primary,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      batch.inventory?.medicine?.brandName ?? 'Unknown Medicine',
                                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600),
                                    ),
                                    Text(
                                      batch.inventory?.medicine?.genericName ?? '',
                                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.textTheme.bodySmall?.color),
                                    ),
                                  ],
                                ),
                              ),
                              AlertBadge(
                                label: isExpired ? 'EXPIRED' : 'EXPIRING',
                                type: AlertType.expiry,
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(
                                child: _InfoItem(
                                  label: 'Batch Number',
                                  value: batch.batchNumber,
                                  icon: Icons.confirmation_number,
                                ),
                              ),
                              Expanded(
                                child: _InfoItem(
                                  label: 'Quantity',
                                  value: '${batch.quantity}',
                                  icon: Icons.inventory,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              Expanded(
                                child: _InfoItem(
                                  label: 'Expiry Date',
                                  value: batch.expiryDate.toString().split(' ')[0],
                                  icon: Icons.calendar_today,
                                ),
                              ),
                              Expanded(
                                child: _InfoItem(
                                  label: 'Days Left',
                                  value: batch.daysUntilExpiry.toString(),
                                  icon: isExpired ? Icons.error : Icons.hourglass_bottom,
                                  valueColor: isExpired ? theme.colorScheme.error : (isExpiring ? theme.colorScheme.primary : theme.colorScheme.secondary),
                                ),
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
  final Color? valueColor;

  const _InfoItem({
    required this.label,
    required this.value,
    required this.icon,
    this.valueColor,
  });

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
        Text(value, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600, color: valueColor)),
      ],
    );
  }
}