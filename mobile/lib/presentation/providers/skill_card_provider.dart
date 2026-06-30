import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/datasources/skill_card_remote_datasource.dart';
import '../../data/models/skill_card_model.dart';
import 'auth_provider.dart';

final skillCardDataSourceProvider = Provider(
  (ref) => SkillCardRemoteDataSource(ref.read(dioProvider)),
);

final skillCardSessionProvider = FutureProvider.family<SkillCardSession, int>((
  ref,
  childId,
) {
  return ref.read(skillCardDataSourceProvider).getSession(childId);
});
