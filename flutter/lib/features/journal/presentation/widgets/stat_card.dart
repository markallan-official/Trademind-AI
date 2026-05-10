import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/glass_container.dart';

class StatCard extends StatelessWidget {
  final String label;
  final String value;
  final String? subValue;
  final Color color;
  final IconData? icon;
  final bool showTrend;

  const StatCard({
    super.key,
    required this.label,
    required this.value,
    this.subValue,
    required this.color,
    this.icon,
    this.showTrend = false,
  });

  @override
  Widget build(BuildContext context) {
    return GlassContainer(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 1.5,
              color: AppTheme.textMuted,
            ),
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  Text(
                    value,
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      color: color,
                      fontFamily: 'monospace',
                    ),
                  ),
                  if (subValue != null)
                    Text(
                      subValue!,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppTheme.textMuted,
                      ),
                    ),
                ],
              ),
              if (icon != null)
                Icon(icon, size: 18, color: color.withOpacity(0.4)),
              if (showTrend)
                _buildMiniChart(),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMiniChart() {
    return Container(
      width: 40,
      height: 20,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          _bar(0.4),
          const SizedBox(width: 2),
          _bar(0.7),
          const SizedBox(width: 2),
          _bar(0.5),
          const SizedBox(width: 2),
          _bar(1.0),
        ],
      ),
    );
  }

  Widget _bar(double h) {
    return Expanded(
      child: Container(
        height: 20 * h,
        decoration: BoxDecoration(
          color: AppTheme.primary.withOpacity(0.3),
          borderRadius: BorderRadius.circular(2),
        ),
      ),
    );
  }
}
