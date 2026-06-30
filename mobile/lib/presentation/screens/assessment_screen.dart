import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../data/datasources/assessment_remote_datasource.dart';
import '../providers/assessment_provider.dart';
import 'results_screen.dart';

class AssessmentScreen extends ConsumerStatefulWidget {
  final int childId;
  const AssessmentScreen({super.key, required this.childId});

  @override
  ConsumerState<AssessmentScreen> createState() => _AssessmentScreenState();
}

class _AssessmentScreenState extends ConsumerState<AssessmentScreen> {
  final Map<int, int> _answers = {}; // questionId -> score
  late Future<List<QuestionModel>> _questionsFuture;
  final PageController _pageController = PageController();
  int _currentIndex = 0;

  @override
  void initState() {
    super.initState();
    _questionsFuture = ref
        .read(assessmentControllerProvider.notifier)
        .fetchQuestions(widget.childId);
  }

  void _submit() {
    if (_answers.isEmpty) return;

    final answersList = _answers.entries
        .map((e) => {'questionId': e.key, 'answerValue': e.value})
        .toList();
    ref
        .read(assessmentControllerProvider.notifier)
        .submit(widget.childId, answersList);
  }

  void _nextPage(int total) {
    if (_currentIndex < total - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  void _prevPage() {
    if (_currentIndex > 0) {
      _pageController.previousPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final submissionState = ref.watch(assessmentControllerProvider);

    ref.listen(assessmentControllerProvider, (prev, next) {
      next.whenOrNull(
        data: (result) {
          if (result != null) {
            Navigator.of(context).pushReplacement(
              MaterialPageRoute(builder: (_) => ResultsScreen(result: result)),
            );
          }
        },
        error: (err, stack) {
          ScaffoldMessenger.of(
            context,
          ).showSnackBar(SnackBar(content: Text('خطأ: $err')));
        },
      );
    });

    return Scaffold(
      appBar: AppBar(
        title: const Text('التقييم'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(6.0),
          child: FutureBuilder<List<QuestionModel>>(
            future: _questionsFuture,
            builder: (context, snapshot) {
              if (!snapshot.hasData) return const SizedBox();
              final progress = (_currentIndex + 1) / snapshot.data!.length;
              return TweenAnimationBuilder<double>(
                duration: const Duration(milliseconds: 300),
                curve: Curves.easeInOut,
                tween: Tween<double>(begin: 0, end: progress),
                builder: (context, value, _) => LinearProgressIndicator(
                  value: value,
                  backgroundColor: Colors.grey[200],
                  valueColor: AlwaysStoppedAnimation<Color>(
                    Theme.of(context).primaryColor,
                  ),
                  minHeight: 6,
                  borderRadius: BorderRadius.circular(3),
                ),
              );
            },
          ),
        ),
      ),
      body: FutureBuilder<List<QuestionModel>>(
        future: _questionsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('خطأ: ${snapshot.error}'));
          }
          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('لا توجد أسئلة متاحة لهذا الطفل'));
          }

          final questions = snapshot.data!;
          final currentQuestion = questions[_currentIndex];
          final isAnswered = _answers.containsKey(currentQuestion.id);

          return Column(
            children: [
              Expanded(
                child: PageView.builder(
                  controller: _pageController,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: questions.length,
                  onPageChanged: (index) {
                    setState(() {
                      _currentIndex = index;
                    });
                  },
                  itemBuilder: (context, index) {
                    final q = questions[index];
                    return SingleChildScrollView(
                      padding: const EdgeInsets.all(24.0),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          if (q.subscaleTitleAr != null) ...[
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 8,
                              ),
                              decoration: BoxDecoration(
                                color: Theme.of(context).primaryColor,
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                q.subscaleTitleAr!,
                                textAlign: TextAlign.center,
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),
                          ],
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 8,
                            ),
                            decoration: BoxDecoration(
                              color: Theme.of(
                                context,
                              ).primaryColor.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              'السؤال ${index + 1} من ${questions.length}',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Theme.of(
                                  context,
                                ).textTheme.bodyLarge?.color, // Fixed contrast
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                          const SizedBox(height: 32),
                          Text(
                            q.textAr,
                            textAlign: TextAlign.center,
                            style: GoogleFonts.cairo(
                              fontSize: 26,
                              fontWeight: FontWeight.bold,
                              height: 1.4,
                              color: Theme.of(
                                context,
                              ).textTheme.bodyLarge?.color, // Fixed contrast
                            ),
                          ),
                          const SizedBox(height: 48),
                          _buildOptionCard(
                            q.id,
                            3,
                            'نعم',
                            Colors.green,
                            Icons.check_circle_outline,
                          ),
                          const SizedBox(height: 16),
                          _buildOptionCard(
                            q.id,
                            2,
                            'أحياناً',
                            Colors.orange,
                            Icons.access_time,
                          ),
                          const SizedBox(height: 16),
                          _buildOptionCard(
                            q.id,
                            1,
                            'نادراً',
                            Colors.amber,
                            Icons.remove_circle_outline,
                          ),
                          const SizedBox(height: 16),
                          _buildOptionCard(
                            q.id,
                            0,
                            'لا',
                            Colors.red,
                            Icons.cancel_outlined,
                          ),
                          const SizedBox(height: 32),
                        ],
                      ),
                    );
                  },
                ),
              ),

              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.05),
                      blurRadius: 20,
                      offset: const Offset(0, -4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    if (_currentIndex > 0)
                      Expanded(
                        child: OutlinedButton(
                          onPressed: _prevPage,
                          style: OutlinedButton.styleFrom(
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            side: BorderSide(color: Colors.grey[300]!),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16),
                            ),
                          ),
                          child: Text(
                            'السابق',
                            style: GoogleFonts.cairo(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Theme.of(
                                context,
                              ).textTheme.bodyMedium?.color, // Fixed contrast
                            ),
                          ),
                        ),
                      ),
                    if (_currentIndex > 0) const SizedBox(width: 16),
                    Expanded(
                      flex: 2,
                      child: ElevatedButton(
                        onPressed: isAnswered
                            ? () {
                                if (_currentIndex == questions.length - 1) {
                                  _submit();
                                } else {
                                  _nextPage(questions.length);
                                }
                              }
                            : null,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Theme.of(context).primaryColor,
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          elevation: 0,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                        ),
                        child: submissionState.isLoading
                            ? SizedBox(
                                height: 24,
                                width: 24,
                                child: CircularProgressIndicator(
                                  color: Theme.of(
                                    context,
                                  ).colorScheme.onPrimary, // Fixed contrast
                                  strokeWidth: 2,
                                ),
                              )
                            : Text(
                                _currentIndex == questions.length - 1
                                    ? 'إنهاء التقييم'
                                    : 'السؤال التالي',
                                style: GoogleFonts.cairo(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: Theme.of(
                                    context,
                                  ).colorScheme.onPrimary, // Fixed contrast
                                ),
                              ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildOptionCard(
    int qId,
    int value,
    String label,
    MaterialColor color,
    IconData icon,
  ) {
    final isSelected = _answers[qId] == value;

    return InkWell(
      onTap: () {
        setState(() {
          _answers[qId] = value;
        });
      },
      borderRadius: BorderRadius.circular(16),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 24),
        decoration: BoxDecoration(
          color: isSelected ? color.withOpacity(0.1) : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected ? color : Colors.grey[200]!,
            width: isSelected ? 2 : 1,
          ),
          boxShadow: [
            if (!isSelected)
              BoxShadow(
                color: Colors.black.withOpacity(0.02),
                blurRadius: 10,
                offset: const Offset(0, 4),
              ),
          ],
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isSelected ? color : Colors.grey[100],
                shape: BoxShape.circle,
              ),
              child: Icon(
                icon,
                color: isSelected ? Colors.white : Colors.grey[400],
                size: 24,
              ),
            ),
            const SizedBox(width: 20),
            Expanded(
              child: Text(
                label,
                style: GoogleFonts.cairo(
                  fontSize: 20,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                  color: isSelected ? color[800] : Colors.black87,
                ),
              ),
            ),
            if (isSelected) Icon(Icons.check_circle, color: color, size: 28),
          ],
        ),
      ),
    );
  }
}
