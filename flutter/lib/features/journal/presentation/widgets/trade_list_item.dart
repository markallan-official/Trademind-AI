import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';

class TradeListItem extends StatelessWidget {
  final String symbol;
  final String direction;
  final double profit;
  final String time;
  final String discipline;

  const TradeListItem({
    super.key,
    required this.symbol,
    required this.direction,
    required this.profit,
    required this.time,
    required this.discipline,
  });

  @override
  Widget build(BuildContext context) {
    bool isWin = profit >= 0;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 20),
      decoration: BoxDecoration(
        color: AppTheme.surface.withOpacity(0.5),
        borderRadius: BorderRadius.circular(16),
        border: Border(
          left: BorderSide(
            color: isWin ? AppTheme.secondary : Colors.redAccent,
            width: 3,
          ),
          right: const BorderSide(color: Colors.white12),
          top: const BorderSide(color: Colors.white12),
          bottom: const BorderSide(color: Colors.white12),
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                symbol,
                style: const TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 15,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 4),
              Row(
                children: [
                  Text(
                    direction,
                    style: TextStyle(
                      fontSize: 9,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1,
                      color: isWin ? AppTheme.secondary : Colors.redAccent,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    time.toUpperCase(),
                    style: const TextStyle(
                      fontSize: 9,
                      color: AppTheme.textMuted,
                    ),
                  ),
                ],
              ),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '${isWin ? '+' : ''}\$${profit.toStringAsFixed(2)}',
                style: TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: isWin ? AppTheme.secondary : Colors.redAccent,
                ),
              ),
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: (isWin ? AppTheme.secondary : Colors.redAccent).withOpacity(0.1),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  discipline,
                  style: TextStyle(
                    fontSize: 8,
                    fontWeight: FontWeight.bold,
                    color: isWin ? AppTheme.secondary : Colors.redAccent,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
