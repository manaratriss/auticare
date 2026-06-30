import 'package:dio/dio.dart';
import '../../core/constants.dart';
import '../models/skill_card_model.dart';

class SkillCardRemoteDataSource {
  final Dio client;

  SkillCardRemoteDataSource(this.client);

  String get baseUrl => '${AppConstants.apiBaseUrl}/skill-cards';

  Future<SkillCardSession> getSession(int childId) async {
    final response = await client.get('$baseUrl/children/$childId/session');
    return SkillCardSession.fromJson(response.data);
  }

  Future<void> completeAudio(int childId, int cardId) async {
    await client.post(
      '$baseUrl/children/$childId/cards/$cardId/audio-complete',
    );
  }

  Future<void> addTimingWarning(int childId, int cardId, int categoryId) async {
    await client.post(
      '$baseUrl/children/$childId/cards/$cardId/categories/$categoryId/warnings',
    );
  }

  Future<SkillCardSession> completeCategory(
    int childId,
    int cardId,
    int categoryId,
  ) async {
    final response = await client.post(
      '$baseUrl/children/$childId/cards/$cardId/categories/$categoryId/complete',
    );
    return SkillCardSession.fromJson(response.data['session']);
  }

  Future<void> uploadRecording(int childId, int cardId, String filePath) async {
    final form = FormData.fromMap({
      'audio': await MultipartFile.fromFile(
        filePath,
        filename: 'child-$childId-card-$cardId.m4a',
      ),
    });
    await client.post(
      '$baseUrl/children/$childId/cards/$cardId/recordings',
      data: form,
    );
  }

  Future<SkillCardSession> retakeWeeklySession(int childId) async {
    final response = await client.post(
      '$baseUrl/children/$childId/weekly-session/retake',
    );
    return SkillCardSession.fromJson(response.data['session']);
  }
}
