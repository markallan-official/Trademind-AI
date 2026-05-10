import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class GeminiVisionService {
  final String apiKey;
  static const String _baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

  GeminiVisionService({required this.apiKey});

  Future<Map<String, dynamic>> analyzeTrade({
    required String symbol,
    required String direction,
    required String emotionalState,
    required String notes,
    required double riskPercent,
    File? image,
  }) async {
    try {
      final String? base64Image = image != null 
          ? base64Encode(await image.readAsBytes())
          : null;

      final Map<String, dynamic> requestBody = {
        'contents': [
          {
            'parts': [
              {
                'text': '''
                  You are an expert educational forex trading coach. 
                  Analyze this trade setup based on the data and provided chart image (if any).
                  
                  INPUT DATA:
                  Symbol: $symbol
                  Direction: $direction
                  Emotional State: $emotionalState
                  Notes: $notes
                  Risk: $riskPercent%
                  
                  Provide a detailed educational response in JSON format with these exact keys:
                  "summary", "strengths", "mistakes", "riskAdvice", "psychology", "lesson", "grade".
                  
                  Be an encouraging coach, not a financial advisor.
                '''
              },
              if (base64Image != null)
                {
                  'inlineData': {
                    'mimeType': 'image/png',
                    'data': base64Image,
                  }
                }
            ]
          }
        ],
        'generationConfig': {
          'responseMimeType': 'application/json',
        }
      };

      final response = await http.post(
        Uri.parse('$_baseUrl?key=$apiKey'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(requestBody),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final String text = data['candidates'][0]['content']['parts'][0]['text'];
        return jsonDecode(text);
      } else {
        throw Exception('Failed to analyze trade: ${response.body}');
      }
    } catch (e) {
      throw Exception('Gemini Service Error: $e');
    }
  }
}
