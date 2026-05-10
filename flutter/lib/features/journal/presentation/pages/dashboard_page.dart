import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/glass_container.dart';
import '../widgets/stat_card.dart';
import '../widgets/ai_insight_card.dart';
import '../widgets/trade_list_item.dart';

class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBody: true,
      appBar: AppBar(
        backgroundColor: AppTheme.background.withOpacity(0.5),
        elevation: 0,
        title: Text(
          'TradeMind AI',
          style: Theme.of(context).textTheme.displayLarge?.copyWith(
                fontSize: 24,
                color: AppTheme.primary,
              ),
        ),
        actions: [
          IconButton(
            icon: const Icon(LucideIcons.bell, color: AppTheme.primary),
            onPressed: () {},
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome Section
            Text(
              'Good Evening, Mark',
              style: Theme.of(context).textTheme.displayLarge?.copyWith(fontSize: 28),
            ),
            const SizedBox(height: 4),
            const Text(
              '"Execution is the only truth in trading."',
              style: TextStyle(
                color: AppTheme.textMuted,
                fontStyle: FontStyle.italic,
              ),
            ),
            const SizedBox(height: 24),

            // Performance Grid
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 1.4,
              children: const [
                StatCard(
                  label: 'WIN RATE',
                  value: '68%',
                  color: AppTheme.primary,
                  showTrend: true,
                ),
                StatCard(
                  label: 'TOTAL TRADES',
                  value: '142',
                  color: AppTheme.textMain,
                  icon: LucideIcons.trendingUp,
                ),
                StatCard(
                  label: 'EMOTIONAL SCORE',
                  value: '8.4',
                  color: Colors.purpleAccent,
                  subValue: '/10',
                  icon: LucideIcons.brainCircuit,
                ),
                StatCard(
                  label: 'RISK RATIO',
                  value: '1.45',
                  color: AppTheme.secondary,
                  icon: LucideIcons.shieldCheck,
                ),
              ],
            ),
            const SizedBox(height: 24),

            // AI Insight Card
            const AIInsightCard(),
            const SizedBox(height: 24),

            // Recent Trades List
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Recent Logs',
                  style: Theme.of(context).textTheme.displayLarge?.copyWith(fontSize: 18),
                ),
                const Text(
                  'ALL HISTORY',
                  style: TextStyle(
                    color: AppTheme.primary,
                    fontWeight: FontWeight.bold,
                    fontSize: 10,
                    letterSpacing: 1.5,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            const TradeListItem(
              symbol: 'GBP/USD',
              direction: 'BUY',
              profit: 420.00,
              time: '2h ago',
              discipline: 'FOCUSED',
            ),
            const TradeListItem(
              symbol: 'EUR/JPY',
              direction: 'SELL',
              profit: -150.00,
              time: '5h ago',
              discipline: 'IMPATIENT',
            ),
            const TradeListItem(
              symbol: 'BTC/USD',
              direction: 'BUY',
              profit: 1100.00,
              time: '1d ago',
              discipline: 'DISCIPLINED',
            ),
            const SizedBox(height: 80), // To avoid covering by FAB
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        backgroundColor: AppTheme.primary,
        child: const Icon(LucideIcons.plus, size: 32),
      ),
      bottomNavigationBar: _buildBottomNav(),
    );
  }

  Widget _buildBottomNav() {
    return Container(
      height: 80,
      margin: const EdgeInsets.only(bottom: 12, left: 16, right: 16),
      decoration: BoxDecoration(
        boxShadow: [
          BoxShadow(
            color: AppTheme.primary.withOpacity(0.1),
            blurRadius: 20,
            spreadRadius: -5,
          ),
        ],
      ),
      child: GlassContainer(
        borderRadius: 24,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _navItem(LucideIcons.layoutGrid, 'Journal', true),
            _navItem(LucideIcons.brainCircuit, 'Insights', false),
            _navItem(LucideIcons.barChart3, 'Mastery', false),
            _navItem(LucideIcons.settings, 'Settings', false),
          ],
        ),
      ),
    );
  }

  Widget _navItem(IconData icon, String label, bool isActive) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(
          icon,
          color: isActive ? AppTheme.primary : AppTheme.textMuted.withOpacity(0.6),
          size: 24,
        ),
        const SizedBox(height: 4),
        Text(
          label.toUpperCase(),
          style: TextStyle(
            fontSize: 9,
            fontWeight: FontWeight.bold,
            letterSpacing: 1,
            color: isActive ? AppTheme.primary : AppTheme.textMuted.withOpacity(0.6),
          ),
        ),
      ],
    );
  }
}
