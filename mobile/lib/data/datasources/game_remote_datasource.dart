import 'package:dio/dio.dart';
import '../../core/constants.dart';
import '../models/game_model.dart';

class GameRemoteDataSource {
  final Dio client;

  GameRemoteDataSource(this.client);

  String get baseUrl => '${AppConstants.apiBaseUrl}/games';

  Future<List<Game>> getGames() async {
    try {
      final response = await client.get(baseUrl);
      if (response.statusCode == 200) {
        return (response.data as List).map((e) => Game.fromJson(e)).toList();
      }
      throw Exception('Failed to load games');
    } catch (e) {
      throw Exception('Games fetch error: $e');
    }
  }

  Future<List<GameCategory>> getCategories(int gameId) async {
    try {
      final response = await client.get('$baseUrl/$gameId/categories');
      if (response.statusCode == 200) {
        return (response.data as List)
            .map((e) => GameCategory.fromJson(e))
            .toList();
      }
      throw Exception('Failed to load categories');
    } catch (e) {
      throw Exception('Categories fetch error: $e');
    }
  }

  Future<List<GameItem>> getGameItems(int categoryId) async {
    try {
      final response = await client.get(
        '$baseUrl/categories/$categoryId/items',
      );
      if (response.statusCode == 200) {
        return (response.data as List)
            .map((e) => GameItem.fromJson(e))
            .toList();
      }
      throw Exception('Failed to load game items');
    } catch (e) {
      throw Exception('Game items fetch error: $e');
    }
  }
}
