import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';
import '../providers/game_provider.dart';
import 'matching_game_screen.dart';
import 'multiple_choice_game_screen.dart';

class GamesScreen extends HookConsumerWidget {
  const GamesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final gamesAsync = ref.watch(gamesListProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('الألعاب التعليمية')),
      body: gamesAsync.when(
        data: (games) => ListView.builder(
          padding: const EdgeInsets.all(20),
          itemCount: games.length,
          itemBuilder: (context, index) {
            final game = games[index];
            return Container(
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: theme.colorScheme.primary.withOpacity(0.2),
                ),
                boxShadow: [
                  BoxShadow(
                    color: theme.primaryColor.withOpacity(0.08),
                    blurRadius: 20,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: ListTile(
                contentPadding: const EdgeInsets.all(16),
                leading: CircleAvatar(
                  backgroundColor: theme.colorScheme.secondary.withOpacity(
                    0.25,
                  ),
                  child: Icon(
                    Icons.videogame_asset_rounded,
                    color: theme.colorScheme.onPrimary,
                  ),
                ),
                title: Text(
                  game.name,
                  style: GoogleFonts.cairo(
                    fontWeight: FontWeight.bold,
                    fontSize: 18,
                    color: theme.colorScheme.onPrimary,
                  ),
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 4),
                  child: Text(
                    game.description,
                    style: GoogleFonts.cairo(
                      color: theme.colorScheme.onPrimary.withOpacity(0.7),
                    ),
                  ),
                ),
                trailing: Icon(
                  Icons.arrow_forward_ios_rounded,
                  size: 16,
                  color: theme.colorScheme.onPrimary.withOpacity(0.5),
                ),
                onTap: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => CategoriesScreen(
                        gameId: game.id,
                        gameName: game.name,
                      ),
                    ),
                  );
                },
              ),
            );
          },
        ),
        loading: () => Center(
          child: CircularProgressIndicator(color: theme.colorScheme.onPrimary),
        ),
        error: (err, stack) =>
            Center(child: Text('Error: $err', style: GoogleFonts.cairo())),
      ),
    );
  }
}

class CategoriesScreen extends ConsumerWidget {
  final int gameId;
  final String gameName;
  const CategoriesScreen({
    super.key,
    required this.gameId,
    required this.gameName,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final categoriesAsync = ref.watch(gameCategoriesProvider(gameId));
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('اختر تصنيف')),
      body: categoriesAsync.when(
        data: (categories) => GridView.builder(
          padding: const EdgeInsets.all(20),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 16,
            mainAxisSpacing: 16,
            childAspectRatio: 1.0,
          ),
          itemCount: categories.length,
          itemBuilder: (context, index) {
            final category = categories[index];
            return InkWell(
              onTap: () {
                Widget screen;
                if (gameName == 'Multiple Choice Game') {
                  screen = MultipleChoiceGameScreen(category: category);
                } else {
                  screen = MatchingGameScreen(category: category);
                }

                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (context) => screen),
                );
              },
              borderRadius: BorderRadius.circular(20),
              child: Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: theme.colorScheme.primary.withOpacity(0.2),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: theme.primaryColor.withOpacity(0.08),
                      blurRadius: 20,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.primary.withOpacity(0.15),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.category_rounded,
                        size: 32,
                        color: theme.colorScheme.onPrimary,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      category.name,
                      textAlign: TextAlign.center,
                      style: GoogleFonts.cairo(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: theme.colorScheme.onPrimary,
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
        loading: () => Center(
          child: CircularProgressIndicator(color: theme.colorScheme.onPrimary),
        ),
        error: (err, stack) =>
            Center(child: Text('Error: $err', style: GoogleFonts.cairo())),
      ),
    );
  }
}
