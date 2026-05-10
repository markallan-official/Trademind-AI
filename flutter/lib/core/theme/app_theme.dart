import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  static const Color background = Color(0xFF020617); // slate-950
  static const Color surface = Color(0xFF0F172A);    // slate-900
  static const Color primary = Color(0xFF6366F1);    // indigo-500
  static const Color secondary = Color(0xFF10B981);  // emerald-500
  static const Color textMain = Color(0xFFF1F5F9);   // slate-100
  static const Color textMuted = Color(0xFF94A3B8);  // slate-400
  static const Color border = Color(0xFF1E293B);    // slate-800

  static ThemeData darkTheme = ThemeData(
    brightness: Brightness.dark,
    scaffoldBackgroundColor: background,
    primaryColor: primary,
    colorScheme: ColorScheme.dark(
      surface: surface,
      primary: primary,
      secondary: secondary,
    ),
    textTheme: GoogleFonts.hankenGroteskTextTheme().copyWith(
      displayLarge: GoogleFonts.spaceGrotesk(
        color: textMain,
        fontWeight: FontWeight.bold,
      ),
      bodyLarge: GoogleFonts.hankenGrotesk(
        color: textMain,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      fillColor: surface,
      filled: true,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: primary),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        padding: const EdgeInsets.symmetric(vertical: 16),
      ),
    ),
  );
}
