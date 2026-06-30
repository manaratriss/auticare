import 'package:flutter/material.dart';
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants.dart';
import '../providers/game_provider.dart';
import '../../data/models/game_model.dart';

class MultipleChoiceGameScreen extends HookConsumerWidget {
  final GameCategory category;
  final bool guidedMode;
  final VoidCallback? onFastAnswer;

  const MultipleChoiceGameScreen({
    super.key,
    required this.category,
    this.guidedMode = false,
    this.onFastAnswer,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final itemsAsync = ref.watch(gameItemsProvider(category.id));
    final sessionItems = useState<List<GameItem>>([]);
    final currentTargetIdx = useState(0);
    final targetItem = useState<GameItem?>(null);
    final options = useState<List<GameItem>>([]);
    final isCorrect = useState<bool?>(null);

    // Guided mode: track time for fast-answer detection
    final lastAnswerTime = useState<DateTime>(DateTime.now());

    void loadRound(int idx, List<GameItem> allItems) {
      if (idx >= sessionItems.value.length) {
        // Game Finished
        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (ctx) {
            final theme = Theme.of(context);
            return AlertDialog(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
              title: Text(
                'أحسنت! 🌟',
                textAlign: TextAlign.center,
                style: GoogleFonts.cairo(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onPrimary,
                ),
              ),
              content: Text(
                'لقد أكملت جميع التحديات بنجاح',
                textAlign: TextAlign.center,
                style: GoogleFonts.cairo(
                  fontSize: 16,
                  color: theme.colorScheme.onPrimary.withOpacity(0.8),
                ),
              ),
              actions: [
                Center(
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: theme.colorScheme.onPrimary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 32,
                          vertical: 12,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(30),
                        ),
                      ),
                      onPressed: () {
                        Navigator.pop(ctx);
                        // In guided mode, pop with true to signal completion
                        if (guidedMode) {
                          Navigator.pop(context, true);
                        } else {
                          Navigator.pop(context);
                        }
                      },
                      child: Text(
                        guidedMode ? 'اللعبة التالية' : 'العودة للألعاب',
                        style: GoogleFonts.cairo(
                          fontSize: 15,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            );
          },
        );
        return;
      }

      final target = sessionItems.value[idx];
      targetItem.value = target;

      // Prepare options: target + 2 random unique distractors
      final distractors = allItems
          .where((item) => item.id != target.id)
          .toList();
      distractors.shuffle();

      final roundOptions = [target, ...distractors.take(2)];
      roundOptions.shuffle();
      options.value = roundOptions;
      isCorrect.value = null;
    }

    void prepareSession(List<GameItem> items) {
      if (items.length < 3) return;

      // 1. Create a repeated list
      final List<GameItem> repeated = [];
      for (var item in items) {
        for (int i = 0; i < category.repeatCount; i++) {
          repeated.add(item);
        }
      }

      // 2. Shuffle for randomness
      repeated.shuffle();

      sessionItems.value = repeated;
      currentTargetIdx.value = 0;
      loadRound(0, items);
    }

    useEffect(() {
      itemsAsync.whenData((items) {
        if (items.length >= 3) {
          prepareSession(items);
        }
      });
      return null;
    }, [itemsAsync]);

    void handleChoice(GameItem choice) {
      if (isCorrect.value != null) return;

      if (choice.id == targetItem.value?.id) {
        // Guided mode fast-answer detection
        if (guidedMode) {
          final elapsed = DateTime.now().difference(lastAnswerTime.value);
          if (elapsed.inSeconds < 3) {
            onFastAnswer?.call();
            lastAnswerTime.value = DateTime.now();
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('⚠️ إجابة سريعة جداً! حاول مرة أخرى بتركيز.'),
                duration: Duration(seconds: 2),
              ),
            );
            return;
          }
          lastAnswerTime.value = DateTime.now();
        }

        isCorrect.value = true;
        Future.delayed(const Duration(milliseconds: 1000), () {
          currentTargetIdx.value++;
          itemsAsync.whenData(
            (items) => loadRound(currentTargetIdx.value, items),
          );
        });
      } else {
        isCorrect.value = false;
        Future.delayed(const Duration(milliseconds: 1000), () {
          isCorrect.value = null;
        });
      }
    }

    final baseUrl = AppConstants.apiBaseUrl.replaceAll('/api', '');

    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(category.name)),
      body: itemsAsync.when(
        data: (items) {
          if (items.length < 3) {
            return const Center(
              child: Text('هذا التصنيف يحتاج إلى 3 صور على الأقل للعب'),
            );
          }

          if (targetItem.value == null) {
            return Center(
              child: CircularProgressIndicator(
                color: theme.colorScheme.onPrimary,
              ),
            );
          }

          return Column(
            children: [
              const SizedBox(height: 40),
              Text(
                'أين الصورة المطابقة؟',
                style: GoogleFonts.cairo(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: theme.colorScheme.onPrimary,
                ),
              ),
              const SizedBox(height: 30),

              // Target Image
              Container(
                width: 200,
                height: 200,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(30),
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
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Image.network(
                    '$baseUrl${targetItem.value!.imageUrl}',
                    fit: BoxFit.contain,
                  ),
                ),
              ),

              const Spacer(),

              // Feedback Icon
              if (isCorrect.value != null)
                Icon(
                  isCorrect.value! ? Icons.check_circle : Icons.cancel,
                  color: isCorrect.value! ? Colors.green : Colors.red,
                  size: 80,
                ),

              const Spacer(),

              // Options
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 40,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: options.value.map((item) {
                    final isTarget = item.id == targetItem.value?.id;
                    final showFeedbackBorder =
                        isCorrect.value != null && isTarget;

                    return GestureDetector(
                      onTap: () => handleChoice(item),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        width: 100,
                        height: 100,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(
                            color: showFeedbackBorder
                                ? Colors.green
                                : theme.colorScheme.primary.withOpacity(0.2),
                            width: showFeedbackBorder ? 3 : 1,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: showFeedbackBorder
                                  ? Colors.green.withOpacity(0.15)
                                  : theme.primaryColor.withOpacity(0.06),
                              blurRadius: showFeedbackBorder ? 15 : 10,
                            ),
                          ],
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(10),
                          child: Image.network(
                            '$baseUrl${item.imageUrl}',
                            fit: BoxFit.contain,
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ],
          );
        },
        loading: () => Center(
          child: CircularProgressIndicator(color: theme.colorScheme.onPrimary),
        ),
        error: (err, stack) => Center(child: Text('Error: $err')),
      ),
    );
  }
}
