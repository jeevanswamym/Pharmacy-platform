import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/supabase_client.dart';
import '../../core/auth/auth_provider.dart'
    .models/inventory.dart';
import '../../models/batch.dart';
import '../../models/medicine.dart';
import '../../widgets/themed_card.dart';
import 'stock_update_form.dart';

class StockManagementScreen extends StatefulWidget {
  final int initialTab;

  const StockManagementScreen({super.key, this.initialTab = 0});

  @override
  State<StockManagementScreen> createState() => _StockManagementScreenState();
}

class _StockManagementScreenState extends State<StockManagementScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<Inventory> _inventory = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this, initialIndex: widget.initialTab);
    _loadInventory();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadInventory() async {
    final auth = context.read<AuthProvider>();
    final pharmacyId = auth.userProfile?.pharmacyId;
    if (pharmacyId == null) return;

    try {
      final data = await SupabaseApi.getInventory(pharmacyId);
      if (mounted) {
        setState(() {
          _inventory = data;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to load inventory: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Stock Management'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Inventory'),
            Tab(text: 'Add Batch'),
          ],
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabController,
              children: [
                _buildInventoryTab(),
                _buildAddBatchTab(),
              ],
            ),
    );
  }

  Widget _buildInventoryTab() {
    if (_inventory.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.inventory_2_outlined, size: 64, color: theme.textTheme.bodySmall?.color),
            const SizedBox(height: 16),
            Text('No inventory items found'),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _loadInventory,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _inventory.length,
        itemBuilder: (context, index) {
          final item = _inventory[index];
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
                        color: theme.colorScheme.primaryContainer,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(Icons.medication, color: theme.colorScheme.primary),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.medicine?.brandName ?? 'Unknown',
                            style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600),
                          ),
                          Text(
                            item.medicine?.genericName ?? '',
                            style: theme.textTheme.bodyMedium?.copyWith(color: theme.textTheme.bodySmall?.color),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: item.isLowStock
                            ? theme.colorScheme.error.withOpacity(0.1)
                            : theme.colorScheme.secondary.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        item.isLowStock ? 'LOW STOCK' : 'IN STOCK',
                        style: theme.textTheme.labelSmall?.copyWith(
                          color: item.isLowStock ? theme.colorScheme.error : theme.colorScheme.secondary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: _StatItem(
                        label: 'On Hand',
                        value: '${item.quantityOnHand}',
                        color: theme.colorScheme.primary,
                      ),
                    ),
                    Expanded(
                      child: _StatItem(
                        label: 'Threshold',
                        value: '${item.lowStockThreshold}',
                        color: theme.colorScheme.primary,
                      ),
                    ),
                    Expanded(
                      child: _StatItem(
                        label: 'Batches',
                        value: '${item.batches.length}',
                        color: theme.colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                if (item.batches.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  const Divider(),
                  const SizedBox(height: 8),
                  Text('Batches', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 8),
                  ...item.batches.map((batch) => _BatchRow(batch: batch)).toList(),
                ],
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildAddBatchTab() {
    return const StockUpdateForm();
  }
}

class _StatItem extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _StatItem({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      children: [
        Text(value, style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700, color: color)),
        Text(label, style: theme.textTheme.bodySmall?.copyWith(color: theme.textTheme.bodySmall?.color)),
      ],
    );
  }
}

class _BatchRow extends StatelessWidget {
  final Batch batch;

  const _BatchRow({required this.batch});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isExpiring = batch.isExpiringSoon;
    final isExpired = batch.isExpired;

    Color statusColor;
    String statusText;
    if (isExpired) {
      statusColor = theme.colorScheme.error;
      statusText = 'EXPIRED';
    } else if (isExpiring) {
      statusColor = theme.colorScheme.primary;
      statusText = 'Expires in ${batch.daysUntilExpiry} days';
    } else {
      statusColor = theme.colorScheme.secondary;
      statusText = '${batch.daysUntilExpiry} days left';
    }

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Batch: ${batch.batchNumber}', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500)),
                Text('Qty: ${batch.quantity}', style: theme.textTheme.bodySmall?.copyWith(color: theme.textTheme.bodySmall?.color)),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(batch.expiryDate.toString().split(' ')[0], style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: statusColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(statusText, style: theme.textTheme.labelSmall?.copyWith(color: statusColor, fontWeight: FontWeight.w600)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}