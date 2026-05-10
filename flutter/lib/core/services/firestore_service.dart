import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

class FirestoreService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;
  final String? _uid = FirebaseAuth.instance.currentUser?.uid;

  // --- Trades CRUD ---

  Future<void> addTrade(Map<String, dynamic> tradeData) async {
    if (_uid == null) throw Exception('User not authenticated');
    
    await _db.collection('trades').add({
      ...tradeData,
      'userId': _uid,
      'status': 'Open',
      'createdAt': FieldValue.serverTimestamp(),
    });
  }

  Stream<List<Map<String, dynamic>>> getTrades() {
    if (_uid == null) return const Stream.empty();
    
    return _db
        .collection('trades')
        .where('userId', isEqualTo: _uid)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => {'id': doc.id, ...doc.data()})
            .toList());
  }

  Future<void> updateTradeNotes(String tradeId, String notes) async {
    await _db.collection('trades').doc(tradeId).update({
      'notes': notes,
      'updatedAt': FieldValue.serverTimestamp(),
    });
  }

  // --- AI Feedback ---

  Stream<List<Map<String, dynamic>>> getAIFeedback(String tradeId) {
    return _db
        .collection('ai_feedback')
        .where('tradeId', isEqualTo: tradeId)
        .where('userId', isEqualTo: _uid)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => {'id': doc.id, ...doc.data()})
            .toList());
  }

  // --- Learning Progress ---

  Future<void> updateProgress(String lessonId) async {
    if (_uid == null) return;

    final progressRef = _db.collection('learning_progress').doc(_uid);
    
    await progressRef.set({
      'userId': _uid,
      'completedLessons': FieldValue.arrayUnion([lessonId]),
      'lastActive': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }
}
