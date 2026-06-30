import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../presentation/providers/auth_provider.dart';
import '../../core/constants.dart';

// --- Models ---

class QuestionModel {
  final int id;
  final String textAr;
  final int subscaleId;
  final String? subscaleTitleAr;

  QuestionModel({
    required this.id,
    required this.textAr,
    required this.subscaleId,
    this.subscaleTitleAr,
  });

  factory QuestionModel.fromJson(Map<String, dynamic> json) {
    return QuestionModel(
      id: json['id'],
      textAr: json['text_ar'],
      subscaleId: json['subscale_id'],
      subscaleTitleAr: json['subscale_title_ar'],
    );
  }
}

class AssessmentResultModel {
  final int assessmentId;
  final String severity;
  final String percentile;
  final double autismIndex;

  AssessmentResultModel({
    required this.assessmentId,
    required this.severity,
    required this.percentile,
    required this.autismIndex,
  });

  factory AssessmentResultModel.fromJson(Map<String, dynamic> json) {
    return AssessmentResultModel(
      assessmentId: json['assessmentId'],
      severity: json['severity'],
      percentile: json['percentile'],
      autismIndex: (json['autismIndex'] as num).toDouble(),
    );
  }
}

// --- Remote Data Source ---

class AssessmentRemoteDataSource {
  final Dio client;
  String get baseUrl => AppConstants.apiBaseUrl;

  AssessmentRemoteDataSource(this.client);

  Future<List<QuestionModel>> getQuestions(int childId, String token) async {
    try {
      final response = await client.get(
        '$baseUrl/assessments/questions/$childId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        return data.map((json) => QuestionModel.fromJson(json)).toList();
      } else {
        throw Exception(
          response.data['message'] ?? 'Failed to fetch questions',
        );
      }
    } catch (e) {
      throw Exception('Fetch questions error: $e');
    }
  }

  Future<AssessmentResultModel> submitAssessment(
    int childId,
    List<Map<String, dynamic>> answers,
    String token,
  ) async {
    try {
      final response = await client.post(
        '$baseUrl/assessments/submit',
        data: {'childId': childId, 'answers': answers},
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );

      if (response.statusCode == 201) {
        return AssessmentResultModel.fromJson(response.data);
      } else {
        throw Exception(response.data['message'] ?? 'Submission failed');
      }
    } catch (e) {
      throw Exception('Submission error: $e');
    }
  }

  Future<List<dynamic>> getHistory(int childId, String token) async {
    try {
      final response = await client.get(
        '$baseUrl/assessments/history/$childId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );
      return response.data;
    } catch (e) {
      throw Exception('Fetch history error: $e');
    }
  }

  Future<Map<String, dynamic>?> getInstructions(
    int childId,
    String token,
  ) async {
    try {
      final response = await client.get(
        '$baseUrl/assessments/instructions/$childId',
        options: Options(headers: {'Authorization': 'Bearer $token'}),
      );
      if (response.statusCode == 200) {
        return response.data as Map<String, dynamic>;
      }
      return null;
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) {
        return null;
      }
      throw Exception('Fetch instructions error: ${e.message}');
    } catch (e) {
      throw Exception('Fetch instructions error: $e');
    }
  }
}

// --- Provider ---

final assessmentRemoteDataSourceProvider = Provider((ref) {
  return AssessmentRemoteDataSource(ref.read(dioProvider));
});
