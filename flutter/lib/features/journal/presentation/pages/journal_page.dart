import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/services/firestore_service.dart';
import '../widgets/trade_history_card.dart';

class JournalPage extends StatefulWidget {
  const JournalPage({super.key});

  @override
  State<JournalPage> createState() => _JournalPageState();
}

class _JournalPageState extends State<JournalPage> {
  final FirestoreService _firestore = FirestoreService();
  String _searchQuery = '';
  String? _filterPair;
  String? _filterEmotion;

  final List<String> _pairs = ['EUR/USD', 'GBP/USD', 'XAU/USD', 'BTC/USD', 'NAS100'];
  final List<String> _emotions = ['Calm', 'Anxious', 'Confident', 'FOMO', 'Revenge'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          // Premium Glassy Header
          SliverAppBar(
            expandedHeight: 180,
            floating: false,
            pinned: true,
            backgroundColor: AppTheme.background,
            flexibleSpace: FlexibleSpaceBar(
              titlePadding: const EdgeInsets.only(left: 20, bottom: 16),
              title: Text(
                'Trading Journal',
                style: Theme.of(context).textTheme.displayLarge?.copyWith(fontSize: 20),
              ),
              background: Container(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      AppTheme.primary.withOpacity(0.1),
                      AppTheme.background,
                    ],
                  ),
                ),
                child: Center(
                  child: Opacity(
                    opacity: 0.05,
                    child: Icon(LucideIcons.bookOpen, size: 120, color: AppTheme.primary),
                  ),
                ),
              ),
            ),
          ),

          // Search & Filter Section
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Search Bar
                  Container(
                    decoration: BoxDecoration(
                      color: AppTheme.surface,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppTheme.border),
                    ),
                    child: TextField(
                      style: const TextStyle(color: Colors.white, fontSize: 14),
                      onChanged: (val) => setState(() => _searchQuery = val.toLowerCase()),
                      decoration: const InputDecoration(
                        hintText: 'Search pair or notes...',
                        prefixIcon: Icon(LucideIcons.search, size: 18, color: AppTheme.textMuted),
                        border: InputBorder.none,
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Quick Filters
                  _SectionHeader(label: 'ASSET FILTER'),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.only(bottom: 16),
                    child: Row(
                      children: [
                        _FilterChip(
                          label: 'ALL',
                          isSelected: _filterPair == null,
                          onTap: () => setState(() => _filterPair = null),
                        ),
                        ..._pairs.map((p) => _FilterChip(
                          label: p,
                          isSelected: _filterPair == p,
                          onTap: () => setState(() => _filterPair = p),
                        )),
                      ],
                    ),
                  ),

                  _SectionHeader(label: 'EMOTIONAL STATE'),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.only(bottom: 24),
                    child: Row(
                      children: [
                        _FilterChip(
                          label: 'ANY',
                          isSelected: _filterEmotion == null,
                          onTap: () => setState(() => _filterEmotion = null),
                        ),
                        ..._emotions.map((e) => _FilterChip(
                          label: e.toUpperCase(),
                          isSelected: _filterEmotion == e,
                          onTap: () => setState(() => _filterEmotion = e),
                        )),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Trade List
          StreamBuilder<List<Map<String, dynamic>>>(
            stream: _firestore.getTrades(),
            builder: (context, snapshot) {
              if (snapshot.connectionState == ConnectionState.waiting) {
                return const SliverFillRemaining(
                  child: Center(child: CircularProgressIndicator()),
                );
              }

              final trades = snapshot.data?.where((t) {
                final matchesSearch = t['symbol'].toString().toLowerCase().contains(_searchQuery) ||
                                     t['notes'].toString().toLowerCase().contains(_searchQuery);
                final matchesPair = _filterPair == null || t['symbol'] == _filterPair;
                final matchesEmotion = _filterEmotion == null || t['emotionalState'] == _filterEmotion;
                
                return matchesSearch && matchesPair && matchesEmotion;
              }).toList() ?? [];

              if (trades.isEmpty) {
                return const SliverFillRemaining(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(LucideIcons.ghost, color: AppTheme.textMuted, size: 48),
                      SizedBox(height: 16),
                      Text('No matching trades found', style: TextStyle(color: AppTheme.textMuted)),
                    ],
                  ),
                );
              }

              return SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                sliver: SliverList(
                  delegate: SliverChildBuilderDelegate(
                    (context, index) => TradeHistoryCard(
                      trade: trades[index],
                      onTap: () {
                        // Navigate to trade details
                      },
                    ),
                    childCount: trades.length,
                  ),
                ),
              );
            },
          ),

          const SliverToBoxAdapter(child: SizedBox(height: 100)),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String label;
  const _SectionHeader({required this.label});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 12),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 9,
          fontWeight: FontWeight.black,
          letterSpacing: 2,
          color: AppTheme.textMuted,
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        margin: const EdgeInsets.only(right: 8),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppTheme.primary.withOpacity(0.2) : AppTheme.surface,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? AppTheme.primary : AppTheme.border,
          ),
          boxShadow: isSelected ? [
            BoxShadow(
              color: AppTheme.primary.withOpacity(0.1),
              blurRadius: 10,
              offset: const Offset(0, 4),
            )
          ] : null,
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppTheme.primary : AppTheme.textMuted,
            fontSize: 10,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}
