import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/glass_container.dart';
import '../widgets/lesson_card.dart';

class LearningHubPage extends StatefulWidget {
  const LearningHubPage({super.key});

  @override
  State<LearningHubPage> createState() => _LearningHubPageState();
}

class _LearningHubPageState extends State<LearningHubPage> {
  final List<Map<String, dynamic>> _roadmap = [
    {
      'title': 'The Fundamentals',
      'duration': '15 mins',
      'level': 'Beginner',
      'icon': LucideIcons.bookOpen,
      'progress': 0.8,
    },
    {
      'title': 'Candlestick Patterns',
      'duration': '25 mins',
      'level': 'Beginner',
      'icon': LucideIcons.barChart,
      'progress': 0.4,
    },
    {
      'title': 'Support & Resistance',
      'duration': '20 mins',
      'level': 'Intermediate',
      'icon': LucideIcons.trendingUp,
      'progress': 0.0,
    },
    {
      'title': 'Risk Management',
      'duration': '30 mins',
      'level': 'Pro',
      'icon': LucideIcons.shieldCheck,
      'progress': 0.0,
    },
    {
      'title': 'Trading Psychology',
      'duration': '40 mins',
      'level': 'Expert',
      'icon': LucideIcons.brainCircuit,
      'progress': 0.0,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          _buildSliverAppBar(),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SizedBox(height: 24),
                  _buildTutorBanner(),
                  const SizedBox(height: 32),
                  const _SectionHeader(title: 'LEARNING ROADMAP', subtitle: 'Follow the path to mastery'),
                  const SizedBox(height: 16),
                  ..._roadmap.map((lesson) => LessonCard(
                    title: lesson['title'],
                    duration: lesson['duration'],
                    level: lesson['level'],
                    icon: lesson['icon'],
                    progress: lesson['progress'],
                    onTap: () {},
                  )),
                  const SizedBox(height: 100),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSliverAppBar() {
    return SliverAppBar(
      expandedHeight: 180,
      pinned: true,
      backgroundColor: AppTheme.background,
      flexibleSpace: FlexibleSpaceBar(
        titlePadding: const EdgeInsets.only(left: 20, bottom: 16),
        title: Text(
          'Academy',
          style: Theme.of(context).textTheme.displayLarge?.copyWith(fontSize: 24, letterSpacing: -1),
        ),
        background: Stack(
          children: [
            Positioned(
              right: -50,
              top: -20,
              child: Opacity(
                opacity: 0.05,
                child: Icon(LucideIcons.graduationCap, size: 280, color: AppTheme.primary),
              ),
            ),
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    AppTheme.primary.withOpacity(0.15),
                    AppTheme.background.withOpacity(0),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTutorBanner() {
    return GlassContainer(
      borderRadius: 24,
      padding: const EdgeInsets.all(24),
      border: Border.all(color: AppTheme.primary.withOpacity(0.3)),
      gradient: [
        AppTheme.primary.withOpacity(0.15),
        AppTheme.primary.withOpacity(0.05),
      ],
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.primary.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(LucideIcons.sparkles, size: 10, color: AppTheme.primary),
                      SizedBox(width: 4),
                      Text(
                        'AI POWERED',
                        style: TextStyle(color: AppTheme.primary, fontSize: 8, fontWeight: FontWeight.black),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Talk to your\nAI Trading Tutor',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    height: 1.1,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Get instant answers to any forex question.',
                  style: TextStyle(color: AppTheme.textMuted, fontSize: 11),
                ),
                const SizedBox(height: 20),
                ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                    backgroundColor: Colors.white,
                    foregroundColor: AppTheme.background,
                  ),
                  child: const Text('START CHAT', style: TextStyle(fontSize: 10, fontWeight: FontWeight.black)),
                ),
              ],
            ),
          ),
          const SizedBox(width: 16),
          _PulseAvatar(),
        ],
      ),
    );
  }
}

class _PulseAvatar extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 100,
      height: 100,
      child: Stack(
        alignment: Alignment.center,
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: AppTheme.primary.withOpacity(0.2), width: 2),
            ),
          ),
          const Icon(LucideIcons.brainCircuit, color: AppTheme.primary, size: 40),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final String subtitle;

  const _SectionHeader({required this.title, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            color: AppTheme.textMuted,
            fontSize: 10,
            fontWeight: FontWeight.black,
            letterSpacing: 2,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          subtitle,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }
}
