import 'game_model.dart';

class SkillCardGame {
  final int categoryId;
  final int sortOrder;
  final int gameId;
  final String gameName;
  final String name;
  final String description;
  final int repeatCount;
  final String mode;
  final bool completed;

  const SkillCardGame({
    required this.categoryId,
    required this.sortOrder,
    required this.gameId,
    required this.gameName,
    required this.name,
    required this.description,
    required this.repeatCount,
    required this.mode,
    required this.completed,
  });

  factory SkillCardGame.fromJson(Map<String, dynamic> json) {
    return SkillCardGame(
      categoryId: json['category_id'],
      sortOrder: json['sort_order'] ?? 0,
      gameId: json['game_id'],
      gameName: json['game_name'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      repeatCount: json['repeat_count'] ?? 1,
      mode: json['mode'] ?? 'AUTO',
      completed: json['progress']?['completed_at'] != null,
    );
  }

  GameCategory toGameCategory() => GameCategory(
    id: categoryId,
    gameId: gameId,
    name: name,
    description: description,
    repeatCount: repeatCount,
    mode: mode,
  );
}

class SkillCard {
  final int id;
  final String title;
  final String description;
  final String imageUrl;
  final String audioUrl;
  final bool audioCompleted;
  final List<SkillCardGame> categories;

  const SkillCard({
    required this.id,
    required this.title,
    required this.description,
    required this.imageUrl,
    required this.audioUrl,
    required this.audioCompleted,
    required this.categories,
  });

  factory SkillCard.fromJson(Map<String, dynamic> json) {
    return SkillCard(
      id: json['id'],
      title: json['title_ar'] ?? '',
      description: json['description'] ?? '',
      imageUrl: json['image_url'],
      audioUrl: json['audio_url'],
      audioCompleted: json['progress']?['audio_completed_at'] != null,
      categories: (json['categories'] as List? ?? [])
          .map((item) => SkillCardGame.fromJson(item))
          .toList(),
    );
  }
}

class SkillCardSession {
  final SkillCard? currentCard;
  final int weeklyOpened;
  final int weeklyLimit;
  final int weeklyRemaining;
  final bool weeklyLocked;
  final bool canRetakeWeekly;
  final List<Map<String, dynamic>> completedCards;

  const SkillCardSession({
    required this.currentCard,
    required this.weeklyOpened,
    required this.weeklyLimit,
    required this.weeklyRemaining,
    required this.weeklyLocked,
    required this.canRetakeWeekly,
    required this.completedCards,
  });

  factory SkillCardSession.fromJson(Map<String, dynamic> json) {
    final weekly = json['weekly'] as Map<String, dynamic>? ?? {};
    return SkillCardSession(
      currentCard: json['currentCard'] == null
          ? null
          : SkillCard.fromJson(json['currentCard']),
      weeklyOpened: weekly['opened'] ?? 0,
      weeklyLimit: weekly['limit'] ?? 3,
      weeklyRemaining: weekly['remaining'] ?? 0,
      weeklyLocked: weekly['locked'] ?? false,
      canRetakeWeekly: weekly['canRetakeWeekly'] ?? false,
      completedCards: List<Map<String, dynamic>>.from(
        (json['completedCards'] as List? ?? []).map(
          (item) => Map<String, dynamic>.from(item),
        ),
      ),
    );
  }
}
