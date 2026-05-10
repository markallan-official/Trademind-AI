import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/glass_container.dart';

class TradeHistoryCard extends StatelessWidget {
  final Map<String, dynamic> trade;
  final VoidCallback onTap;

  const TradeHistoryCard({
    super.key,
    required this.trade,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final bool isBuy = trade['direction'] == 'Buy';
    final double? score = trade['disciplineScore']?.toDouble();
    
    return GestureDetector(
      onTap: onTap,
      child: GlassContainer(
        borderRadius: 20,
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: isBuy ? AppTheme.secondary.withOpacity(0.1) : Colors.redAccent.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: isBuy ? AppTheme.secondary.withOpacity(0.3) : Colors.redAccent.withOpacity(0.3)),
                      ),
                      child: Text(
                        isBuy ? 'LONG' : 'SHORT',
                        style: TextStyle(
                          color: isBuy ? AppTheme.secondary : Colors.redAccent,
                          fontSize: 9,
                          fontWeight: FontWeight.black,
                          letterSpacing: 1,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Text(
                      trade['symbol'] ?? '---',
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                        fontFamily: 'monospace',
                      ),
                    ),
                  ],
                ),
                if (score != null) _ScoreBadge(score: score),
              ],
            ),
            const SizedBox(height: 16),
            if (trade['aiShortSummary'] != null)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.03),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    const Icon(LucideIcons.brainCircuit, size: 14, color: AppTheme.primary),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        trade['aiShortSummary'],
                        style: const TextStyle(color: Colors.white70, fontSize: 11, fontStyle: FontStyle.italic),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                _MetaItem(
                  icon: LucideIcons.smile,
                  label: trade['emotionalState'] ?? 'Neutral',
                  color: _getEmotionColor(trade['emotionalState']),
                ),
                Text(
                  _formatDate(trade['createdAt']),
                  style: const TextStyle(color: AppTheme.textMuted, fontSize: 10),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Color _getEmotionColor(String? emotion) {
    switch (emotion) {
      case 'Anxious': return Colors.orangeAccent;
      case 'FOMO': return Colors.redAccent;
      case 'Calm': return AppTheme.secondary;
      case 'Confident': return AppTheme.primary;
      default: return AppTheme.textMuted;
    }
  }

  String _formatDate(dynamic timestamp) {
    if (timestamp == null) return '---';
    // Simplified for demo, usually use intl package
    return 'MAY 08, 10:04'; 
  }
}

class _ScoreBadge extends StatelessWidget {
  final double score;
  const _ScoreBadge({required this.score});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: AppTheme.primary.withOpacity(0.1),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(LucideIcons.shieldCheck, size: 10, color: AppTheme.primary),
          const SizedBox(width: 4),
          Text(
            score.toInt().toString(),
            style: const TextStyle(color: AppTheme.primary, fontSize: 10, fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }
}

class _MetaItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;

  const _MetaItem({required this.icon, required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 12, color: color),
        const SizedBox(width: 6),
        Text(
          label.toUpperCase(),
          style: TextStyle(color: color, fontSize: 9, fontWeight: FontWeight.bold, letterSpacing: 0.5),
        ),
      ],
    );
  }
}
