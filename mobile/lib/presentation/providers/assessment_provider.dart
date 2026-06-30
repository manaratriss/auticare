import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/datasources/assessment_remote_datasource.dart';
import 'auth_provider.dart';

final assessmentControllerProvider =
    AsyncNotifierProvider<AssessmentController, AssessmentResultModel?>(
      AssessmentController.new,
    );

class AssessmentController extends AsyncNotifier<AssessmentResultModel?> {
  @override
  FutureOr<AssessmentResultModel?> build() {
    return null;
  }

  Future<List<QuestionModel>> fetchQuestions(int childId) async {
    final user = ref.read(authStateProvider).value;
    if (user == null || user.token.isEmpty)
      throw Exception("Not authenticated");

    return await ref
        .read(assessmentRemoteDataSourceProvider)
        .getQuestions(childId, user.token);
  }

  Future<void> submit(int childId, List<Map<String, dynamic>> answers) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final user = ref.read(authStateProvider).value;
      if (user == null || user.token.isEmpty)
        throw Exception("Not authenticated");
      return await ref
          .read(assessmentRemoteDataSourceProvider)
          .submitAssessment(childId, answers, user.token);
    });
  }
}

final assessmentHistoryProvider = FutureProvider.family<List<dynamic>, int>((
  ref,
  childId,
) async {
  final user = ref.read(authStateProvider).value;
  if (user == null || user.token.isEmpty) throw Exception("Not authenticated");
  return await ref
      .read(assessmentRemoteDataSourceProvider)
      .getHistory(childId, user.token);
});
