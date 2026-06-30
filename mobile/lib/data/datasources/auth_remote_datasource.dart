import 'package:dio/dio.dart';
import '../../core/constants.dart';
import '../models/user_model.dart';

class AuthRemoteDataSource {
  final Dio client;

  AuthRemoteDataSource(this.client);

  String get baseUrl => '${AppConstants.apiBaseUrl}/auth';

  Future<UserModel> login(String email, String password) async {
    try {
      final response = await client.post(
        '$baseUrl/login',
        data: {'email': email, 'password': password},
      );

      if (response.statusCode == 200) {
        return UserModel.fromJson(response.data);
      } else {
        throw Exception(response.data['message'] ?? 'Login failed');
      }
    } catch (e) {
      throw Exception('Login error: $e');
    }
  }

  Future<UserModel> register(
    String name,
    String email,
    String password,
    String role,
  ) async {
    try {
      final response = await client.post(
        '$baseUrl/register',
        data: {
          'name': name,
          'email': email,
          'password': password,
          'role': role,
        },
      );

      if (response.statusCode == 201) {
        return UserModel.fromJson(response.data);
      } else {
        throw Exception(response.data['message'] ?? 'Registration failed');
      }
    } catch (e) {
      throw Exception('Registration error: $e');
    }
  }
}