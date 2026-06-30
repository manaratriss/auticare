import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/datasources/game_remote_datasource.dart';
import '../../data/models/game_model.dart';
import 'auth_provider.dart';

final gameRemoteDataSourceProvider = Provider((ref) {
  return GameRemoteDataSource(ref.read(dioProvider));
});

final gamesListProvider = FutureProvider<List<Game>>((ref) async {
  return ref.read(gameRemoteDataSourceProvider).getGames();
});

final gameCategoriesProvider = FutureProvider.family<List<GameCategory>, int>((
  ref,
  gameId,
) async {
  return ref.read(gameRemoteDataSourceProvider).getCategories(gameId);
});

final gameItemsProvider = FutureProvider.family<List<GameItem>, int>((
  ref,
  categoryId,
) async {
  return ref.read(gameRemoteDataSourceProvider).getGameItems(categoryId);
});
