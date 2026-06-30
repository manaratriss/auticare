class Game {
  final int id;
  final String name;
  final String description;

  Game({required this.id, required this.name, required this.description});

  factory Game.fromJson(Map<String, dynamic> json) {
    return Game(
      id: json['id'],
      name: json['name'],
      description: json['description'] ?? '',
    );
  }
}

class GameCategory {
  final int id;
  final int gameId;
  final String name;
  final String description;
  final int repeatCount;
  final String mode; // 'AUTO' or 'MANUAL'

  GameCategory({
    required this.id,
    required this.gameId,
    required this.name,
    required this.description,
    required this.repeatCount,
    required this.mode,
  });

  factory GameCategory.fromJson(Map<String, dynamic> json) {
    return GameCategory(
      id: json['id'],
      gameId: json['game_id'],
      name: json['name'],
      description: json['description'] ?? '',
      repeatCount: json['repeat_count'] ?? 1,
      mode: json['mode'] ?? 'AUTO',
    );
  }
}

class GameItem {
  final int id;
  final int categoryId;
  final String imageUrl;
  final int? stageId;

  GameItem({
    required this.id,
    required this.categoryId,
    required this.imageUrl,
    this.stageId,
  });

  factory GameItem.fromJson(Map<String, dynamic> json) {
    return GameItem(
      id: json['id'],
      categoryId: json['category_id'],
      imageUrl: json['image_url'],
      stageId: json['stage_id'],
    );
  }
}
