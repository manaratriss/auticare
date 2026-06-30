import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/datasources/assessment_remote_datasource.dart';
import '../../data/models/instruction_model.dart';
import 'auth_provider.dart';

class InstructionsState {
  final bool hasAssessment;
  final String severity;
  final List<InstructionModel> instructions;

  InstructionsState({
    required this.hasAssessment,
    this.severity = '',
    this.instructions = const [],
  });
}

final instructionsProvider = FutureProvider.family<InstructionsState, int>((
  ref,
  childId,
) async {
  final user = ref.read(authStateProvider).value;
  if (user == null || user.token.isEmpty) throw Exception('Not authenticated');

  final data = await ref
      .read(assessmentRemoteDataSourceProvider)
      .getInstructions(childId, user.token);

  if (data == null) {
    return InstructionsState(hasAssessment: false);
  }

  final result = InstructionsResult.fromJson(data);
  return InstructionsState(
    hasAssessment: true,
    severity: result.severity,
    instructions: result.instructions,
  );
});
