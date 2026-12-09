import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../models/medicine.dart';
import '../../models/pharmacy.dart';
import '../../widgets/themed_card.dart';

class PharmacyDetailScreen extends StatefulWidget {
  final Pharmacy pharmacy;
  final Medicine medicine;

  const PharmacyDetailScreen({
    super.key,
    required this.pharmacy,
    required this.medicine,
  });

  @override
  State<PharmacyDetailScreen> createState() => _PharmacyDetailScreenState();
}

class _PharmacyDetailScreenState extends State<PharmacyDetailScreen> {
  Map<String, dynamic>? _stock;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadStock();
  }

  Future<void> _loadStock() async {
    try {
      final data = await ApiClient.getPharmacyStock(widget.pharmacy.id, medicineId: widget.medicine.id);
      if (mounted && data.isNotEmpty) {
        setState(() {
          _stock = data.first;
          _isLoading = false;
        });
      } else if (mounted) {
        setState(() => _isLoading = false);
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

    return Scaffold(
      appBar: AppBar(title: Text(widget.pharmacy.name)),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ThemedCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 56,
                              height: 56,
                              decoration: BoxDecoration(
                                color: theme.colorScheme.primaryContainer,
                                borderRadius: BorderRadius.circular(14),
                              ),
                              child: Icon(
                                Icons.local_pharmacy,
                                color: theme.colorScheme.primary,
                                size: 28,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    widget.pharmacy.name,
                                    style: theme.textTheme.titleLarge?.copyWith(
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    widget.pharmacy.address,
                                    style: theme.textTheme.bodyMedium,
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      Icon(Icons.phone, size: 16, color: theme.textTheme.bodySmall?.color),
                                      const SizedBox(width: 4),
                                      Text(
                                        widget.pharmacy.phone,
                                        style: theme.textTheme.bodyMedium,
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'Availability: ${widget.medicine.brandName}',
                    style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 16),
                  if (_stock != null) ...[
                    ThemedCard(
                      child: Column(
                        children: [
                          _buildStockRow('In Stock', '${_stock!['quantity_on_hand'] ?? 0} units', Icons.check_circle, theme.colorScheme.primary),
                          const Divider(height: 24),
                          _buildStockRow('Low Stock Threshold', '${_stock!['low_stock_threshold'] ?? 0} units', Icons.warning_amber, theme.colorScheme.primary),
                          if (_stock!['medicine'] != null) ...[
                            const Divider(height: 24),
                            _buildStockRow('Form', _stock!['medicine']['form'] ?? 'N/A', Icons.medication, theme.colorScheme.primary),
                            const Divider(height: 24),
                            _buildStockRow('Strength', _stock!['medicine']['strength'] ?? 'N/A', Icons.straighten, theme.colorScheme.primary),
                          ],
                        ],
                      ),
                    ),
                  ] else ...[
                    ThemedCard(
                      child: Center(
                        child: Column(
                          children: [
                            Icon(Icons.inventory_2_outlined, size: 48, color: theme.textTheme.bodySmall?.color),
                            const SizedBox(height: 16),
                            Text('Stock information not available'),
                          ],
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
    );
  }

  Widget _buildStockRow(String label, String value, IconData icon, Color color) {
    final theme = Theme.of(context);
    return Row(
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
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: theme.textTheme.bodySmall?.copyWith(color: theme.textTheme.bodySmall?.color)),
              Text(value, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600)),
            ],
          ),
        ),
      ],
    );
  }
}