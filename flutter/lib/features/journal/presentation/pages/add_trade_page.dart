import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/glass_container.dart';

class AddTradePage extends StatefulWidget {
  const AddTradePage({super.key});

  @override
  State<AddTradePage> createState() => _AddTradePageState();
}

class _AddTradePageState extends State<AddTradePage> {
  final _formKey = GlobalKey<FormState>();
  File? _image;
  String _selectedPair = 'EUR/USD';
  bool _isBuy = true;
  String _emotionalState = 'Calm';
  final TextEditingController _notesController = TextEditingController();
  final TextEditingController _riskController = TextEditingController(text: '1.0');

  final List<String> _pairs = ['EUR/USD', 'GBP/USD', 'XAU/USD', 'BTC/USD', 'NAS100'];
  final List<String> _emotions = ['Calm', 'Anxious', 'Confident', 'FOMO', 'Revenge'];

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.gallery);
    if (pickedFile != null) {
      setState(() => _image = File(pickedFile.path));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(LucideIcons.chevronLeft, color: AppTheme.textMain),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Log Position',
          style: Theme.of(context).textTheme.displayLarge?.copyWith(fontSize: 20),
        ),
      ),
      body: Form(
        key: _formKey,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Image Upload Area
              GestureDetector(
                onTap: _pickImage,
                child: GlassContainer(
                  borderRadius: 20,
                  padding: const EdgeInsets.all(2),
                  child: Container(
                    height: 180,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      image: _image != null 
                        ? DecorationImage(image: FileImage(_image!), fit: BoxFit.cover)
                        : null,
                    ),
                    child: _image == null ? Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(LucideIcons.imagePlus, color: AppTheme.primary.withOpacity(0.5), size: 40),
                        const SizedBox(height: 12),
                        const Text(
                          'Upload Chart Screenshot',
                          style: TextStyle(color: AppTheme.primary, fontWeight: FontWeight.bold),
                        ),
                        const Text(
                          'Tap to browse gallery',
                          style: TextStyle(color: AppTheme.textMuted, fontSize: 10),
                        ),
                      ],
                    ) : const SizedBox(),
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // Pair Selection
              _label('ASSET PAIR'),
              DropdownButtonFormField<String>(
                value: _selectedPair,
                dropdownColor: AppTheme.surface,
                decoration: _inputDecoration(),
                items: _pairs.map((p) => DropdownMenuItem(value: p, child: Text(p))).toList(),
                onChanged: (val) => setState(() => _selectedPair = val!),
              ),
              const SizedBox(height: 20),

              // Direction Toggle
              _label('TRADE DIRECTION'),
              Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: AppTheme.surface,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Row(
                  children: [
                    _directionButton('BUY', true),
                    _directionButton('SELL', false),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Risk & Emotion
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _label('RISK %'),
                        TextFormField(
                          controller: _riskController,
                          keyboardType: TextInputType.number,
                          decoration: _inputDecoration(),
                          style: const TextStyle(fontFamily: 'monospace'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(child: Container()), // Spacer
                ],
              ),
              const SizedBox(height: 20),

              _label('PSYCHOLOGICAL STATE'),
              Wrap(
                spacing: 8,
                children: _emotions.map((e) => ChoiceChip(
                  label: Text(e),
                  selected: _emotionalState == e,
                  onSelected: (val) => setState(() => _emotionalState = e),
                  selectedColor: AppTheme.primary.withOpacity(0.2),
                  labelStyle: TextStyle(
                    color: _emotionalState == e ? AppTheme.primary : AppTheme.textMuted,
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                  ),
                  backgroundColor: AppTheme.surface,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                )).toList(),
              ),
              const SizedBox(height: 20),

              _label('JOURNAL NOTES'),
              TextFormField(
                controller: _notesController,
                maxLines: 4,
                decoration: _inputDecoration(hint: 'Why are you entering this trade?'),
              ),
              const SizedBox(height: 40),

              // Analyze Button
              SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: () {
                    // Logic to save to Firebase and call Gemini
                  },
                  child: const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(LucideIcons.brainCircuit, size: 20),
                      SizedBox(width: 12),
                      Text('COMMIT & ANALYZE', style: TextStyle(letterSpacing: 1.5, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _label(String text) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 9,
          fontWeight: FontWeight.black,
          letterSpacing: 2,
          color: AppTheme.textMuted,
        ),
      ),
    );
  }

  InputDecoration _inputDecoration({String? hint}) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Colors.white24, fontSize: 13),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    );
  }

  Widget _directionButton(String label, bool isBuy) {
    bool active = _isBuy == isBuy;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() => _isBuy = isBuy),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          height: 44,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: active ? (isBuy ? AppTheme.secondary : Colors.redAccent) : Colors.transparent,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontWeight: FontWeight.bold,
              color: active ? Colors.white : AppTheme.textMuted,
            ),
          ),
        ),
      ),
    );
  }
}
