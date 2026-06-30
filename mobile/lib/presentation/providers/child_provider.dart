import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../../data/models/child_model.dart';
import 'auth_provider.dart';
import '../../core/constants.dart';

final childProvider = AsyncNotifierProvider<ChildNotifier, List<ChildModel>>(
  () {
    return ChildNotifier();
  },
);

class ChildNotifier extends AsyncNotifier<List<ChildModel>> {
  @override
  Future<List<ChildModel>> build() async {
    return _fetchChildren();
  }

  Future<List<ChildModel>> _fetchChildren() async {
    final dio = ref.read(dioProvider);
    final user = ref.read(authStateProvider).value;

    if (user == null || user.token.isEmpty) {
      debugPrint('❌ CHILD_PROVIDER: User is null or token is empty!');
      throw Exception('User not authenticated');
    }

    final token = user.token;
    debugPrint('✅ CHILD_PROVIDER: User found. Token length: ${token.length}');
    debugPrint('🔑 CHILD_PROVIDER: Token start: ${token.substring(0, 10)}...');

    final url = '${AppConstants.apiBaseUrl}/children';
    debugPrint('🌐 CHILD_PROVIDER: Fetching from: $url');
    debugPrint('📤 CHILD_PROVIDER: Adding Authorization Header...');

    try {
      final response = await dio.get(
        url,
        options: Options(headers: {'Authorization': 'Bearer ${user.token}'}),
      );

      if (response.statusCode == 200) {
        final List data = response.data;
        return data.map((e) => ChildModel.fromJson(e)).toList();
      }
      return [];
    } catch (e) {
      throw Exception('Failed to load children: $e');
    }
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() => _fetchChildren());
  }

  Future<void> addChild({
    required String name,
    required String gender,
    required DateTime dob,
    required String type,
  }) async {
    final dio = ref.read(dioProvider);
    final user = ref.read(authStateProvider).value;

    if (user == null) throw Exception('User not authenticated');

    final url = '${AppConstants.apiBaseUrl}/children';

    await dio.post(
      url,
      data: {
        'name': name,
        'gender': gender,
        'dob': dob.toIso8601String(),
        'type': type,
      },
      options: Options(headers: {'Authorization': 'Bearer ${user.token}'}),
    );

    // Refresh list
    await refresh();
  }
}
