import 'package:flutter/material.dart';

class AlertBadge extends StatelessWidget {
  final String label;
  final AlertType type;
  final bool small;

  const AlertBadge({
    super.key,
    required this.label,
    required this.type,
    this.small = false,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final extension = theme.extension<_ThemeColors>();

    Color backgroundColor;
    Color textColor;

    switch (type) {
      case AlertType.lowStock:
        backgroundColor = extension?.warning ?? theme.colorScheme.error;
        textColor = Colors.white;
        break;
      case AlertType.expiry:
        backgroundColor = extension?.error ?? theme.colorScheme.error;
        textColor = Colors.white;
        break;
    }

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: small ? 8 : 10,
        vertical: small ? 4 : 6,
      ),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(small ? 8 : 10),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: textColor,
          fontSize: small ? 10 : 12,
          fontWeight: FontWeight.w600,
          fontFamily: 'Inter',
        ),
      ),
    );
  }
}

enum AlertType { lowStock, expiry }

abstract class _ThemeColors extends ThemeExtension<_ThemeColors> {
  Color? get warning;
  Color? get error;
}