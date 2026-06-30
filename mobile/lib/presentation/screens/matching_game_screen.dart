import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants.dart';
import '../providers/game_provider.dart';
import '../../data/models/game_model.dart';

enum GameSide { left, right }

class DragItemData {
  final int id;
  final GameSide side;
  final int index;
  DragItemData({required this.id, required this.side, required this.index});
}

class MatchingGameScreen extends HookConsumerWidget {
  final GameCategory category;
  final bool guidedMode;
  final VoidCallback? onFastAnswer;

  const MatchingGameScreen({
    super.key,
    required this.category,
    this.guidedMode = false,
    this.onFastAnswer,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final itemsAsync = ref.watch(gameItemsProvider(category.id));

    // Stages management
    final allStagesItems = useState<List<List<GameItem>>>([]);
    final currentStageIdx = useState(0);

    final leftItems = useState<List<GameItem>>([]);
    final rightItems = useState<List<GameItem>>([]);
    final matchedIndices = useState<Set<int>>({});

    final dragStartPoint = useState<Offset?>(null);
    final dragEndPoint = useState<Offset?>(null);

    // Guided mode: track time of last accepted match for fast-answer detection
    final lastMatchTime = useState<DateTime>(DateTime.now());

    final leftKeys = useMemoized(
      () => List.generate(50, (index) => GlobalKey()),
    );
    final rightKeys = useMemoized(
      () => List.generate(50, (index) => GlobalKey()),
    );

    void loadStage(int stageIdx) {
      if (stageIdx >= allStagesItems.value.length) return;

      final stageItems = allStagesItems.value[stageIdx];
      leftItems.value = List<GameItem>.from(stageItems)..shuffle();
      rightItems.value = List<GameItem>.from(stageItems)..shuffle();
      matchedIndices.value = {};
    }

    useEffect(() {
      itemsAsync.whenData((items) {
        if (items.isNotEmpty) {
          List<List<GameItem>> stages = [];

          if (category.mode == 'MANUAL') {
            // Group by stage_id
            final Map<int, List<GameItem>> grouped = {};
            for (var item in items) {
              if (item.stageId != null) {
                grouped.putIfAbsent(item.stageId!, () => []).add(item);
              }
            }
            // Sort stages by their ID or just take the map values
            stages = grouped.values.toList();
          } else {
            // AUTO Mode: 5 items per stage
            final shuffled = List<GameItem>.from(items)..shuffle();
            for (int i = 0; i < shuffled.length; i += 3) {
              stages.add(shuffled.sublist(i, min(i + 3, shuffled.length)));
            }
          }

          allStagesItems.value = stages;
          currentStageIdx.value = 0;
          if (stages.isNotEmpty) {
            loadStage(0);
          }
        }
      });
      return null;
    }, [itemsAsync]);

    void handleMatch(int leftIdx, int rightIdx) {
      final leftItem = leftItems.value[leftIdx];
      final rightItem = rightItems.value[rightIdx];

      if (leftItem.id == rightItem.id &&
          !matchedIndices.value.contains(leftIdx)) {
        // Guided mode fast-answer detection: if match came in < 3 seconds, warn and reject
        if (guidedMode) {
          final elapsed = DateTime.now().difference(lastMatchTime.value);
          if (elapsed.inSeconds < 3) {
            onFastAnswer?.call();
            // Reset timer and show warning — leave pair unmatched
            lastMatchTime.value = DateTime.now();
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('⚠️ إجابة سريعة جداً! حاول مرة أخرى بتركيز.'),
                duration: Duration(seconds: 2),
              ),
            );
            return;
          }
          lastMatchTime.value = DateTime.now();
        }

        matchedIndices.value = {...matchedIndices.value, leftIdx};

        if (matchedIndices.value.length == leftItems.value.length) {
          Future.delayed(const Duration(milliseconds: 500), () {
            bool hasNextStage =
                currentStageIdx.value + 1 < allStagesItems.value.length;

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
                    hasNextStage ? 'رائع! 👏' : 'ممتاز! 🎉',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.cairo(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                      color: theme.colorScheme.onPrimary,
                    ),
                  ),
                  content: Text(
                    hasNextStage
                        ? 'مستعد للمرحلة التالية؟'
                        : 'لقد نجحت في مطابقة جميع الصور في هذا التصنيف!',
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
                            if (hasNextStage) {
                              currentStageIdx.value++;
                              loadStage(currentStageIdx.value);
                            } else {
                              // In guided mode, pop with true to signal completion
                              if (guidedMode) {
                                Navigator.pop(context, true);
                              } else {
                                Navigator.pop(context);
                              }
                            }
                          },
                          child: Text(
                            hasNextStage
                                ? 'المرحلة التالية'
                                : (guidedMode
                                      ? 'اللعبة التالية'
                                      : 'العودة للألعاب'),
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
          });
        }
      }
    }

    final theme = Theme.of(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF5F9F9),
      appBar: AppBar(title: Text('لعبة المطابقة: ${category.name}')),
      body: LayoutBuilder(
        builder: (context, constraints) {
          return itemsAsync.when(
            data: (items) {
              if (leftItems.value.isEmpty)
                return const Center(child: Text('لا يوجد عناصر كافية'));

              return Stack(
                children: [
                  Positioned.fill(
                    child: CustomPaint(
                      painter: EnhancedLinePainter(
                        leftItems: leftItems.value,
                        rightItems: rightItems.value,
                        matchedIndices: matchedIndices.value,
                        leftKeys: leftKeys,
                        rightKeys: rightKeys,
                        dragStart: dragStartPoint.value,
                        dragEnd: dragEndPoint.value,
                        context: context,
                      ),
                    ),
                  ),

                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 20,
                      vertical: 40,
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                          children: List.generate(leftItems.value.length, (
                            index,
                          ) {
                            final item = leftItems.value[index];
                            final isMatched = matchedIndices.value.contains(
                              index,
                            );
                            return GameItemContainer(
                              key: leftKeys[index],
                              item: item,
                              side: GameSide.left,
                              isMatched: isMatched,
                              onDragStart: (offset) =>
                                  dragStartPoint.value = offset,
                              onDragUpdate: (offset) =>
                                  dragEndPoint.value = offset,
                              onDragEnd: () {
                                dragStartPoint.value = null;
                                dragEndPoint.value = null;
                              },
                              onAccept: (incomingIdx, _) =>
                                  handleMatch(index, incomingIdx),
                              index: index,
                            );
                          }),
                        ),

                        Column(
                          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                          children: List.generate(rightItems.value.length, (
                            index,
                          ) {
                            final item = rightItems.value[index];
                            return GameItemContainer(
                              key: rightKeys[index],
                              item: item,
                              side: GameSide.right,
                              isMatched: false,
                              onDragStart: (offset) =>
                                  dragStartPoint.value = offset,
                              onDragUpdate: (offset) =>
                                  dragEndPoint.value = offset,
                              onDragEnd: () {
                                dragStartPoint.value = null;
                                dragEndPoint.value = null;
                              },
                              onAccept: (incomingIdx, _) =>
                                  handleMatch(incomingIdx, index),
                              index: index,
                            );
                          }),
                        ),
                      ],
                    ),
                  ),
                ],
              );
            },
            loading: () => Center(
              child: CircularProgressIndicator(
                color: theme.colorScheme.onPrimary,
              ),
            ),
            error: (err, stack) => Center(child: Text('Error: $err')),
          );
        },
      ),
    );
  }
}

class GameItemContainer extends StatelessWidget {
  final GameItem item;
  final GameSide side;
  final bool isMatched;
  final Function(Offset) onDragStart;
  final Function(Offset) onDragUpdate;
  final VoidCallback onDragEnd;
  final Function(int, GameSide) onAccept;
  final int index;

  const GameItemContainer({
    super.key,
    required this.item,
    required this.side,
    required this.isMatched,
    required this.onDragStart,
    required this.onDragUpdate,
    required this.onDragEnd,
    required this.onAccept,
    required this.index,
  });

  @override
  Widget build(BuildContext context) {
    return DragTarget<DragItemData>(
      onWillAccept: (data) => data != null && data.side != side && !isMatched,
      onAccept: (data) => onAccept(data.index, data.side),
      builder: (context, candidateData, rejectedData) {
        return Draggable<DragItemData>(
          data: DragItemData(id: item.id, side: side, index: index),
          maxSimultaneousDrags: isMatched ? 0 : 1,
          onDragStarted: () {
            final box = context.findRenderObject() as RenderBox;
            onDragStart(box.localToGlobal(box.size.center(Offset.zero)));
          },
          onDragUpdate: (details) => onDragUpdate(details.globalPosition),
          onDraggableCanceled: (_, __) => onDragEnd(),
          onDragCompleted: onDragEnd,
          feedback: Material(
            color: Colors.transparent,
            child: GameItemWidget(
              item: item,
              isMatched: false,
              isDragging: true,
            ),
          ),
          childWhenDragging: Opacity(
            opacity: 0.3,
            child: GameItemWidget(item: item, isMatched: false),
          ),
          child: GameItemWidget(
            item: item,
            isMatched: isMatched,
            isCandidate: candidateData.isNotEmpty,
          ),
        );
      },
    );
  }
}

class GameItemWidget extends StatelessWidget {
  final GameItem item;
  final bool isMatched;
  final bool isDragging;
  final bool isCandidate;

  const GameItemWidget({
    super.key,
    required this.item,
    required this.isMatched,
    this.isDragging = false,
    this.isCandidate = false,
  });

  @override
  Widget build(BuildContext context) {
    final baseUrl = AppConstants.apiBaseUrl.replaceAll('/api', '');

    return AnimatedScale(
      duration: const Duration(milliseconds: 200),
      scale: isCandidate ? 1.2 : (isDragging ? 1.1 : 1.0),
      child: Container(
        width: 120,
        height: 120,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: isMatched
                  ? Colors.green.withOpacity(0.2)
                  : (isCandidate
                        ? Colors.orange.withOpacity(0.3)
                        : Colors.black.withOpacity(0.08)),
              blurRadius: 15,
              spreadRadius: 2,
            ),
          ],
          border: (isMatched || isCandidate)
              ? Border.all(
                  color: isMatched ? Colors.green : Colors.orange,
                  width: 3,
                )
              : null,
        ),
        child: Stack(
          children: [
            Center(
              child: Padding(
                padding: const EdgeInsets.all(5),
                child: Image.network(
                  '$baseUrl${item.imageUrl}',
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) =>
                      const Icon(Icons.image_not_supported, color: Colors.grey),
                ),
              ),
            ),
            if (isMatched)
              const Positioned(
                top: 5,
                right: 5,
                child: Icon(Icons.check_circle, color: Colors.green, size: 20),
              ),
          ],
        ),
      ),
    );
  }
}

class EnhancedLinePainter extends CustomPainter {
  final List<GameItem> leftItems;
  final List<GameItem> rightItems;
  final Set<int> matchedIndices;
  final List<GlobalKey> leftKeys;
  final List<GlobalKey> rightKeys;
  final Offset? dragStart;
  final Offset? dragEnd;
  final BuildContext context;

  EnhancedLinePainter({
    required this.leftItems,
    required this.rightItems,
    required this.matchedIndices,
    required this.leftKeys,
    required this.rightKeys,
    this.dragStart,
    this.dragEnd,
    required this.context,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final RenderBox? stackBox = context.findRenderObject() as RenderBox?;
    if (stackBox == null) return;

    final matchPaint = Paint()
      ..color = Colors.green.withOpacity(0.6)
      ..strokeWidth = 5.0
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;

    final dragPaint = Paint()
      ..color = Colors.orange.withOpacity(0.8)
      ..strokeWidth = 4.0
      ..strokeCap = StrokeCap.round
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2);

    for (var leftIdx in matchedIndices) {
      final leftItem = leftItems[leftIdx];
      final rightIdx = rightItems.indexWhere((item) => item.id == leftItem.id);

      if (leftIdx != -1 && rightIdx != -1) {
        final start = _getCenter(leftKeys[leftIdx], stackBox);
        final end = _getCenter(rightKeys[rightIdx], stackBox);
        if (start != null && end != null) {
          _drawCurvedLine(canvas, start, end, matchPaint);
        }
      }
    }

    if (dragStart != null && dragEnd != null) {
      final startLocal = stackBox.globalToLocal(dragStart!);
      final endLocal = stackBox.globalToLocal(dragEnd!);
      canvas.drawLine(startLocal, endLocal, dragPaint);
      canvas.drawCircle(endLocal, 6, dragPaint);
    }
  }

  void _drawCurvedLine(Canvas canvas, Offset start, Offset end, Paint paint) {
    final path = Path();
    path.moveTo(start.dx, start.dy);
    final controlPoint1 = Offset(start.dx + (end.dx - start.dx) / 2, start.dy);
    final controlPoint2 = Offset(start.dx + (end.dx - start.dx) / 2, end.dy);
    path.cubicTo(
      controlPoint1.dx,
      controlPoint1.dy,
      controlPoint2.dx,
      controlPoint2.dy,
      end.dx,
      end.dy,
    );
    canvas.drawPath(path, paint);
  }

  Offset? _getCenter(GlobalKey key, RenderBox stackBox) {
    final RenderBox? box = key.currentContext?.findRenderObject() as RenderBox?;
    if (box == null) return null;
    return stackBox.globalToLocal(
      box.localToGlobal(box.size.center(Offset.zero)),
    );
  }

  @override
  bool shouldRepaint(covariant EnhancedLinePainter oldDelegate) => true;
}
