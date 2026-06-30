import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:just_audio/just_audio.dart';
import 'package:audio_session/audio_session.dart';
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants.dart';
import '../../data/models/child_model.dart';
import '../../data/models/skill_card_model.dart';
import '../providers/child_provider.dart';
import '../providers/skill_card_provider.dart';
import 'matching_game_screen.dart';
import 'multiple_choice_game_screen.dart';

class SkillCardsScreen extends ConsumerWidget {
  const SkillCardsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final children = ref.watch(childProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('تنمية المهارات')),
      body: children.when(
        data: (items) {
          if (items.isEmpty) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(32.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.primary.withOpacity(0.15),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.child_care_rounded,
                        size: 80,
                        color: theme.colorScheme.onPrimary,
                      ),
                    ),
                    const SizedBox(height: 24),
                    Text(
                      'أضف طفلاً أولاً للبدء',
                      style: GoogleFonts.cairo(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: theme.colorScheme.onPrimary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'يجب إضافة طفل في النظام لبدء تنمية المهارات وتتبع تقدمه.',
                      textAlign: TextAlign.center,
                      style: GoogleFonts.cairo(
                        fontSize: 16,
                        color: theme.textTheme.bodyMedium?.color?.withOpacity(
                          0.7,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.all(20),
            itemCount: items.length,
            itemBuilder: (context, index) {
              final child = items[index];
              final isVerbal = child.type == 'VERBAL';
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
                child: InkWell(
                  borderRadius: BorderRadius.circular(20),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ChildSkillCardScreen(child: child),
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Row(
                      children: [
                        Container(
                          width: 56,
                          height: 56,
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: isVerbal
                                  ? [
                                      theme.colorScheme.onPrimary,
                                      theme.colorScheme.secondary,
                                    ]
                                  : [
                                      theme.colorScheme.secondary,
                                      theme.colorScheme.primary,
                                    ],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            isVerbal
                                ? Icons.record_voice_over_rounded
                                : Icons.hearing_rounded,
                            color: Colors.white,
                            size: 28,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                child.name,
                                style: GoogleFonts.cairo(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                  color: theme.colorScheme.onPrimary,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: isVerbal
                                      ? theme.colorScheme.onPrimary.withOpacity(
                                          0.08,
                                        )
                                      : theme.colorScheme.secondary.withOpacity(
                                          0.15,
                                        ),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  isVerbal ? 'طفل ناطق' : 'طفل غير ناطق',
                                  style: GoogleFonts.cairo(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: isVerbal
                                        ? theme.colorScheme.onPrimary
                                        : theme.colorScheme.onPrimary
                                              .withOpacity(0.7),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          Icons.arrow_forward_ios_rounded,
                          size: 16,
                          color: theme.colorScheme.onPrimary.withOpacity(0.5),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          );
        },
        loading: () => Center(
          child: CircularProgressIndicator(color: theme.colorScheme.onPrimary),
        ),
        error: (error, _) => Center(
          child: Text('تعذر تحميل الأطفال: $error', style: GoogleFonts.cairo()),
        ),
      ),
    );
  }
}

class ChildSkillCardScreen extends ConsumerStatefulWidget {
  final ChildModel child;

  const ChildSkillCardScreen({super.key, required this.child});

  @override
  ConsumerState<ChildSkillCardScreen> createState() =>
      _ChildSkillCardScreenState();
}

class _ChildSkillCardScreenState extends ConsumerState<ChildSkillCardScreen> {
  final AudioPlayer _player = AudioPlayer();
  final AudioRecorder _recorder = AudioRecorder();
  StreamSubscription<PlayerState>? _playerSubscription;
  SkillCardSession? _session;
  bool _loading = true;
  bool _playing = false;
  bool _recording = false;
  bool _uploading = false;
  bool _audioMarked = false;

  Future<void> _configureAudioSession() async {
    try {
      final session = await AudioSession.instance;
      await session.configure(
        const AudioSessionConfiguration(
          avAudioSessionCategory: AVAudioSessionCategory.playAndRecord,
          avAudioSessionCategoryOptions:
              AVAudioSessionCategoryOptions.defaultToSpeaker,
          avAudioSessionMode: AVAudioSessionMode.defaultMode,
          avAudioSessionRouteSharingPolicy:
              AVAudioSessionRouteSharingPolicy.defaultPolicy,
          androidAudioAttributes: AndroidAudioAttributes(
            contentType: AndroidAudioContentType.music,
            flags: AndroidAudioFlags.none,
            usage: AndroidAudioUsage.media,
          ),
          androidAudioFocusGainType: AndroidAudioFocusGainType.gain,
          androidWillPauseWhenDucked: true,
        ),
      );
    } catch (e) {
      debugPrint('Error configuring audio session: $e');
    }
  }

  @override
  void initState() {
    super.initState();
    _configureAudioSession();
    _loadSession();
    _playerSubscription = _player.playerStateStream.listen((state) {
      if (state.processingState == ProcessingState.completed) {
        _handleAudioCompleted();
      }
      if (mounted) {
        setState(() {
          _playing =
              state.playing &&
              state.processingState != ProcessingState.completed;
        });
      }
    });
  }

  @override
  void dispose() {
    _playerSubscription?.cancel();
    _player.dispose();
    _recorder.dispose();
    super.dispose();
  }

  Future<void> _loadSession() async {
    setState(() => _loading = true);
    try {
      final session = await ref
          .read(skillCardDataSourceProvider)
          .getSession(widget.child.id);
      if (!mounted) return;
      setState(() {
        _session = session;
        _audioMarked = session.currentCard?.audioCompleted ?? false;
        _loading = false;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() => _loading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'تعذر تحميل الكروت: $error',
            style: GoogleFonts.cairo(),
          ),
        ),
      );
    }
  }

  Future<void> _retakeWeeklySession() async {
    setState(() => _loading = true);
    try {
      final session = await ref
          .read(skillCardDataSourceProvider)
          .retakeWeeklySession(widget.child.id);
      if (!mounted) return;
      setState(() {
        _session = session;
        _audioMarked = session.currentCard?.audioCompleted ?? false;
        _loading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'تم بدء إعادة المحاولة بنجاح! بالتوفيق للطفل 🌟',
            style: GoogleFonts.cairo(),
          ),
        ),
      );
    } catch (error) {
      if (!mounted) return;
      setState(() => _loading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'تعذر إعادة المحاولة: $error',
            style: GoogleFonts.cairo(),
          ),
        ),
      );
    }
  }

  String _mediaUrl(String path) {
    if (path.startsWith('http')) return path;
    return '${AppConstants.apiBaseUrl.replaceAll('/api', '')}$path';
  }

  Future<void> _playCardAudio() async {
    final card = _session?.currentCard;
    if (card == null) return;
    try {
      await _player.setVolume(1.0);
      await _player.setUrl(_mediaUrl(card.audioUrl));
      await _player.play();
    } catch (e) {
      debugPrint('Error playing audio: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('تعذر تشغيل الصوت: $e', style: GoogleFonts.cairo()),
          ),
        );
      }
    }
  }

  Future<void> _handleAudioCompleted() async {
    final card = _session?.currentCard;
    if (card == null || _audioMarked) return;
    _audioMarked = true;
    try {
      await ref
          .read(skillCardDataSourceProvider)
          .completeAudio(widget.child.id, card.id);
      if (mounted) setState(() {});
    } catch (_) {
      _audioMarked = false;
    }
  }

  Future<void> _toggleRecording() async {
    final card = _session?.currentCard;
    if (card == null || _uploading) return;
    if (_recording) {
      final path = await _recorder.stop();
      if (!mounted) return;
      setState(() {
        _recording = false;
        _uploading = path != null;
      });
      if (path != null) {
        try {
          await ref
              .read(skillCardDataSourceProvider)
              .uploadRecording(widget.child.id, card.id, path);
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('تم حفظ تسجيل الطفل', style: GoogleFonts.cairo()),
              ),
            );
          }
        } catch (error) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(
                  'تعذر رفع التسجيل: $error',
                  style: GoogleFonts.cairo(),
                ),
              ),
            );
          }
        }
      }
      if (mounted) setState(() => _uploading = false);
      return;
    }

    if (!await _recorder.hasPermission()) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'يجب السماح باستخدام الميكروفون',
              style: GoogleFonts.cairo(),
            ),
          ),
        );
      }
      return;
    }
    final path = kIsWeb
        ? 'skill-card-${card.id}-${DateTime.now().millisecondsSinceEpoch}.m4a'
        : '${(await getTemporaryDirectory()).path}/skill-card-${card.id}-${DateTime.now().millisecondsSinceEpoch}.m4a';
    await _recorder.start(
      const RecordConfig(encoder: AudioEncoder.aacLc),
      path: path,
    );
    if (mounted) setState(() => _recording = true);
  }

  Future<void> _startGames() async {
    final card = _session?.currentCard;
    if (card == null || !_audioMarked) return;
    final dataSource = ref.read(skillCardDataSourceProvider);
    for (final game in card.categories.where((item) => !item.completed)) {
      final screen = game.gameName == 'Multiple Choice Game'
          ? MultipleChoiceGameScreen(
              category: game.toGameCategory(),
              guidedMode: true,
              onFastAnswer: () => dataSource.addTimingWarning(
                widget.child.id,
                card.id,
                game.categoryId,
              ),
            )
          : MatchingGameScreen(
              category: game.toGameCategory(),
              guidedMode: true,
              onFastAnswer: () => dataSource.addTimingWarning(
                widget.child.id,
                card.id,
                game.categoryId,
              ),
            );
      final completed = await Navigator.push<bool>(
        context,
        MaterialPageRoute(builder: (_) => screen),
      );
      if (completed != true || !mounted) return;
      final session = await dataSource.completeCategory(
        widget.child.id,
        card.id,
        game.categoryId,
      );
      if (!mounted) return;
      setState(() {
        _session = session;
        _audioMarked = session.currentCard?.audioCompleted ?? false;
      });
    }
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'أحسنت! تم اجتياز الكارت بنجاح',
            style: GoogleFonts.cairo(),
          ),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    if (_loading) {
      return Scaffold(
        body: Center(
          child: CircularProgressIndicator(color: theme.colorScheme.onPrimary),
        ),
      );
    }
    final session = _session;
    final card = session?.currentCard;
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'تنمية مهارات - ${widget.child.name}',
          style: const TextStyle(fontSize: 18),
        ),
      ),
      body: RefreshIndicator(
        onRefresh: _loadSession,
        child: ListView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          children: [
            if (session != null) ...[
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: theme.colorScheme.primary.withOpacity(0.2),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: theme.primaryColor.withOpacity(0.06),
                      blurRadius: 15,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'تقدم كروت هذا الأسبوع',
                          style: GoogleFonts.cairo(
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                            color: theme.colorScheme.onPrimary,
                          ),
                        ),
                        Text(
                          '${session.weeklyOpened} من ${session.weeklyLimit}',
                          style: GoogleFonts.cairo(
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                            color: theme.colorScheme.onPrimary.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: LinearProgressIndicator(
                        value: session.weeklyOpened / session.weeklyLimit,
                        minHeight: 8,
                        backgroundColor: theme.colorScheme.primary.withOpacity(
                          0.25,
                        ),
                        valueColor: AlwaysStoppedAnimation<Color>(
                          theme.colorScheme.onPrimary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
            ],
            if (card == null)
              _EmptyCardState(
                weeklyLocked: session?.weeklyLocked ?? false,
                completedCount: session?.completedCards.length ?? 0,
                canRetakeWeekly: session?.canRetakeWeekly ?? false,
                onRetake: _retakeWeeklySession,
              )
            else ...[
              Card(
                color: Colors.white,
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                  side: BorderSide(
                    color: theme.colorScheme.primary.withOpacity(0.2),
                  ),
                ),
                clipBehavior: Clip.antiAlias,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      height: 300,
                      margin: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.primary.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Image.network(
                          _mediaUrl(card.imageUrl),
                          fit: BoxFit.contain,
                        ),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
                      child: Column(
                        children: [
                          Text(
                            card.title,
                            textAlign: TextAlign.center,
                            style: GoogleFonts.cairo(
                              fontSize: 22,
                              fontWeight: FontWeight.bold,
                              color: theme.colorScheme.onPrimary,
                            ),
                          ),
                          if (card.description.isNotEmpty) ...[
                            const SizedBox(height: 8),
                            Text(
                              card.description,
                              textAlign: TextAlign.center,
                              style: GoogleFonts.cairo(
                                fontSize: 15,
                                color: theme.colorScheme.onPrimary.withOpacity(
                                  0.7,
                                ),
                                height: 1.5,
                              ),
                            ),
                          ],
                          const SizedBox(height: 20),

                          // Custom styled audio button
                          InkWell(
                            onTap: _playing ? null : _playCardAudio,
                            borderRadius: BorderRadius.circular(16),
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                vertical: 14,
                                horizontal: 16,
                              ),
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  colors: _playing
                                      ? [
                                          theme.colorScheme.onPrimary
                                              .withOpacity(0.7),
                                          theme.colorScheme.secondary
                                              .withOpacity(0.7),
                                        ]
                                      : [
                                          theme.colorScheme.onPrimary,
                                          theme.colorScheme.secondary,
                                        ],
                                ),
                                borderRadius: BorderRadius.circular(16),
                                boxShadow: [
                                  BoxShadow(
                                    color: theme.colorScheme.onPrimary
                                        .withOpacity(0.2),
                                    blurRadius: 8,
                                    offset: const Offset(0, 4),
                                  ),
                                ],
                              ),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(
                                    _playing
                                        ? Icons.volume_up_rounded
                                        : Icons.play_circle_fill_rounded,
                                    color: Colors.white,
                                    size: 24,
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    _playing
                                        ? 'جاري تشغيل الصوت...'
                                        : _audioMarked
                                        ? 'الاستماع مرة أخرى'
                                        : 'استمع إلى التسجيل التعليمي',
                                    style: GoogleFonts.cairo(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 16,
                                      color: Colors.white,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),

                          if (widget.child.type == 'VERBAL') ...[
                            const SizedBox(height: 12),
                            // Custom styled recording button
                            InkWell(
                              onTap: _uploading ? null : _toggleRecording,
                              borderRadius: BorderRadius.circular(16),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 300),
                                padding: const EdgeInsets.symmetric(
                                  vertical: 14,
                                  horizontal: 16,
                                ),
                                decoration: BoxDecoration(
                                  color: _recording
                                      ? Colors.red.shade50
                                      : Colors.white,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: _recording
                                        ? Colors.red
                                        : theme.colorScheme.secondary
                                              .withOpacity(0.6),
                                    width: 2,
                                  ),
                                ),
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    if (_uploading)
                                      SizedBox(
                                        width: 20,
                                        height: 20,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2.5,
                                          valueColor:
                                              AlwaysStoppedAnimation<Color>(
                                                theme.colorScheme.onPrimary,
                                              ),
                                        ),
                                      )
                                    else
                                      Icon(
                                        _recording
                                            ? Icons.stop_circle_rounded
                                            : Icons.mic_rounded,
                                        color: _recording
                                            ? Colors.red
                                            : theme.colorScheme.onPrimary,
                                        size: 24,
                                      ),
                                    const SizedBox(width: 8),
                                    Text(
                                      _uploading
                                          ? 'جاري حفظ تسجيل الطفل...'
                                          : _recording
                                          ? 'إيقاف وحفظ تسجيل الطفل'
                                          : 'سجل صوت طفلك وهو ينطقها',
                                      style: GoogleFonts.cairo(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 15,
                                        color: _recording
                                            ? Colors.red
                                            : theme.colorScheme.onPrimary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Launch Game Section
              if (!_audioMarked)
                Container(
                  padding: const EdgeInsets.symmetric(
                    vertical: 16,
                    horizontal: 20,
                  ),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primary.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: theme.colorScheme.primary.withOpacity(0.3),
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        Icons.lock_rounded,
                        color: theme.colorScheme.onPrimary,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          'استمع إلى التسجيل كاملاً لفتح الألعاب التفاعلية.',
                          style: GoogleFonts.cairo(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: theme.colorScheme.onPrimary,
                          ),
                        ),
                      ),
                    ],
                  ),
                )
              else
                InkWell(
                  onTap: _startGames,
                  borderRadius: BorderRadius.circular(20),
                  child: Container(
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          theme.colorScheme.onPrimary,
                          theme.colorScheme.secondary,
                        ],
                      ),
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: [
                        BoxShadow(
                          color: theme.colorScheme.onPrimary.withOpacity(0.2),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(
                          Icons.play_circle_filled_rounded,
                          color: Colors.white,
                          size: 32,
                        ),
                        const SizedBox(width: 12),
                        Text(
                          'ابدأ ألعاب البطاقة التعليمية',
                          style: GoogleFonts.cairo(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(width: 8),
                        const Icon(
                          Icons.arrow_forward_rounded,
                          color: Colors.white,
                          size: 20,
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}

class _EmptyCardState extends StatelessWidget {
  final bool weeklyLocked;
  final int completedCount;
  final bool canRetakeWeekly;
  final VoidCallback? onRetake;

  const _EmptyCardState({
    required this.weeklyLocked,
    required this.completedCount,
    this.canRetakeWeekly = false,
    this.onRetake,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
        boxShadow: [
          BoxShadow(
            color: theme.primaryColor.withOpacity(0.08),
            blurRadius: 20,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: weeklyLocked
                  ? theme.colorScheme.primary.withOpacity(0.25)
                  : theme.colorScheme.secondary.withOpacity(0.25),
              shape: BoxShape.circle,
            ),
            child: Icon(
              weeklyLocked
                  ? Icons.workspace_premium_rounded
                  : Icons.auto_awesome_rounded,
              size: 72,
              color: theme.colorScheme.onPrimary,
            ),
          ),
          const SizedBox(height: 24),
          Text(
            weeklyLocked
                ? 'رائع! لقد أكملت الحد الأسبوعي'
                : 'لا توجد كروت جديدة',
            style: GoogleFonts.cairo(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              color: theme.colorScheme.onPrimary,
            ),
          ),
          const SizedBox(height: 12),
          Text(
            weeklyLocked
                ? 'لقد أنهيت الـ 3 كروت المخصصة لهذا الأسبوع بنجاح. سيفتح الكارت التالي الأسبوع القادم إن شاء الله.'
                : 'لا توجد بطاقات تعليمية مفعلة حالياً في النظام لهذا الطفل.',
            textAlign: TextAlign.center,
            style: GoogleFonts.cairo(
              fontSize: 16,
              color: theme.colorScheme.onPrimary.withOpacity(0.6),
              height: 1.5,
            ),
          ),
          if (weeklyLocked && canRetakeWeekly) ...[
            const SizedBox(height: 20),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: theme.colorScheme.onPrimary,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(30),
                ),
              ),
              onPressed: onRetake,
              icon: const Icon(Icons.replay_rounded, size: 20),
              label: Text(
                'إعادة محاولة كروت هذا الأسبوع',
                style: GoogleFonts.cairo(fontWeight: FontWeight.bold),
              ),
            ),
          ],
          const SizedBox(height: 24),
          const Divider(),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.check_circle_outline_rounded,
                color: theme.colorScheme.onPrimary,
              ),
              const SizedBox(width: 8),
              Text(
                'مجموع الكروت المكتملة: $completedCount',
                style: GoogleFonts.cairo(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: theme.colorScheme.onPrimary,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
