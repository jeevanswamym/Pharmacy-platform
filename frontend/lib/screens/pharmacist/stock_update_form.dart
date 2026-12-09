import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/api/supabase_client.dart';
import '../../core/auth/auth_provider.dart';
import '../../models/inventory.dart';
import '../../models/medicine.dart';
import '../../widgets/primary_button.dart';
import '../../widgets/themed_card.dart';

class StockUpdateForm extends StatefulWidget {
  const StockUpdateForm({super.key});

  @override
  State<StockUpdateForm> createState() => _StockUpdateFormState();
}

class _StockUpdateFormState extends State<StockUpdateForm> {
  final _formKey = GlobalKey<FormState>();
  final _batchNumberController = TextEditingController();
  final _quantityController = TextEditingController();
  final _expiryDateController = TextEditingController();

  Inventory? _selectedInventory;
  List<Inventory> _inventory = [];
  bool _isLoading = false;
  bool _isLoadingInventory = true;
  DateTime? _selectedExpiryDate;

  @override
  void initState() {
    super.initState();
    _loadInventory();
  }

  @override
  void dispose() {
    _batchNumberController.dispose();
    _quantityController.dispose();
    _expiryDateController.dispose();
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
          _isLoadingInventory = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoadingInventory = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to load inventory: $e')));
      }
    }
  }

  Future<void> _selectExpiryDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _selectedExpiryDate ?? DateTime.now().add(const Duration(days: 365)),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365 * 5)),
    );
    if (date != null) {
      setState(() {
        _selectedExpiryDate = date;
        _expiryDateController.text = date.toString().split(' ')[0];
      });
    }
  }

  Future<void> _submitBatch() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedInventory == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please select a medicine')));
      return;
    }

    setState(() => _isLoading = true);

    try {
      await SupabaseApi.createBatch(
        inventoryId: _selectedInventory!.id,
        batchNumber: _batchNumberController.text.trim(),
        quantity: int.parse(_quantityController.text),
        expiryDate: _expiryDateController.text,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Batch added successfully')));
        _batchNumberController.clear();
        _quantityController.clear();
        _expiryDateController.clear();
        _selectedExpiryDate = null;
        setState(() => _selectedInventory = null);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to add batch: $e')));
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Add New Batch', style: theme.textTheme.displaySmall?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            Text('Record a new inventory batch with expiry tracking', style: theme.textTheme.bodyLarge?.copyWith(color: theme.textTheme.bodySmall?.color)),
            const SizedBox(height: 24),

            ThemedCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Medicine', style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 12),
                  _isLoadingInventory
                      ? const Center(child: CircularProgressIndicator())
                      : DropdownButtonFormField<Inventory>(
                          value: _selectedInventory,
                          decoration: const InputDecoration(labelText: 'Select Medicine'),
                          items: _inventory.map((item) {
                            return DropdownMenuItem(
                              value: item,
                              child: Text('${item.medicine?.brandName ?? 'Unknown'} (${item.medicine?.genericName ?? ''}) - Stock: ${item.quantityOnHand}'),
                            );
                          }).toList(),
                          onChanged: (value) => setState(() => _selectedInventory = value),
                          validator: (value) => value == null ? 'Please select a medicine' : null,
                        ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            ThemedCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Batch Details', style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _batchNumberController,
                    decoration: const InputDecoration(
                      labelText: 'Batch Number',
                      hintText: 'e.g., BATCH-2024-001',
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please enter batch number';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _quantityController,
                    decoration: const InputDecoration(
                      labelText: 'Quantity',
                      hintText: 'e.g., 100',
                    ),
                    keyboardType: TextInputType.number,
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please enter quantity';
                      }
                      if (int.tryParse(value) == null || int.parse(value) <= 0) {
                        return 'Please enter a valid quantity';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _expiryDateController,
                    decoration: const InputDecoration(
                      labelText: 'Expiry Date',
                      suffixIcon: Icon(Icons.calendar_today),
                    ),
                    readOnly: true,
                    onTap: _selectExpiryDate,
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'Please select expiry date';
                      }
                      return null;
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            PrimaryButton(
              label: 'Add Batch',
              isLoading: _isLoading,
              onPressed: _submitBatch,
            ),
          ],
        ),
      ),
    );
  }
}