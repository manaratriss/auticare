import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import '../../data/models/instruction_model.dart';
import '../providers/instruction_provider.dart';
import '../providers/child_provider.dart';

class InstructionsScreen extends ConsumerWidget {
  const InstructionsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final childrenAsync = ref.watch(childProvider);

    return childrenAsync.when(
      data: (children) {
        if (children.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.child_care_rounded,
                  size: 80,
                  color: Colors.grey[400],
                ),
                const SizedBox(height: 16),
                Text(
                  'لا يوجد أطفال مسجلين',
                  style: GoogleFonts.cairo(
                    fontSize: 18,
                    color: Colors.grey[500],
                  ),
                ),
              ],
            ),
          );
        }

        return _ChildInstructionSelector(children: children);
      },
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => Center(child: Text('خطأ: $err')),
    );
  }
}

class _ChildInstructionSelector extends ConsumerStatefulWidget {
  final dynamic children;
  const _ChildInstructionSelector({required this.children});

  @override
  ConsumerState<_ChildInstructionSelector> createState() =>
      _ChildInstructionSelectorState();
}

class _ChildInstructionSelectorState
    extends ConsumerState<_ChildInstructionSelector> {
  int? _selectedChildId;

  @override
  void initState() {
    super.initState();
    if (widget.children.isNotEmpty) {
      _selectedChildId = widget.children[0].id;
    }
  }

  @override
  Widget build(BuildContext context) {
    final children = widget.children;

    return Column(
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.04),
                blurRadius: 10,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: DropdownButtonFormField<int>(
            value: _selectedChildId,
            decoration: InputDecoration(
              labelText: 'اختاري الطفل',
              labelStyle: GoogleFonts.cairo(fontSize: 14),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
              ),
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 12,
              ),
            ),
            items: children.map<DropdownMenuItem<int>>((child) {
              return DropdownMenuItem<int>(
                value: child.id,
                child: Text(
                  '${child.name} (${child.type ?? "غير محدد"})',
                  style: GoogleFonts.cairo(),
                ),
              );
            }).toList(),
            onChanged: (id) {
              setState(() => _selectedChildId = id);
            },
          ),
        ),
        Expanded(
          child: _selectedChildId == null
              ? const Center(child: Text('اختاري طفلاً لعرض الإرشادات'))
              : _InstructionsList(childId: _selectedChildId!),
        ),
      ],
    );
  }
}

class _InstructionsList extends ConsumerWidget {
  final int childId;
  const _InstructionsList({required this.childId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final instructionsAsync = ref.watch(instructionsProvider(childId));

    return instructionsAsync.when(
      data: (state) {
        if (!state.hasAssessment) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(32),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: Colors.orange.withOpacity(0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.assignment_outlined,
                      size: 64,
                      color: Colors.orange[400],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'يرجى إجراء تقييم أول',
                    style: GoogleFonts.cairo(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                      color: Colors.orange[700],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'يجب إجراء تقييم للطفل أولاً لعرض الإرشادات المناسبة',
                    style: GoogleFonts.cairo(
                      fontSize: 16,
                      color: Colors.grey[600],
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          );
        }

        if (state.instructions.isEmpty) {
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(32),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: Colors.green.withOpacity(0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      Icons.check_circle_outline,
                      size: 64,
                      color: Colors.green[400],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'لا توجد مجالات ضعف',
                    style: GoogleFonts.cairo(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                      color: Colors.green[700],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'لم يُظهر الطفل ضعفاً ملحوظاً في أي مجال',
                    style: GoogleFonts.cairo(
                      fontSize: 16,
                      color: Colors.grey[600],
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          );
        }

        return ListView.builder(
          padding: const EdgeInsets.all(20),
          itemCount: state.instructions.length,
          itemBuilder: (context, index) {
            final instr = state.instructions[index];
            return _InstructionCard(
              instruction: instr,
              severity: state.severity,
            );
          },
        );
      },
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
              const SizedBox(height: 16),
              Text(
                'حدث خطأ',
                style: GoogleFonts.cairo(fontSize: 18, color: Colors.red[700]),
              ),
              const SizedBox(height: 8),
              Text(
                err.toString(),
                style: GoogleFonts.cairo(fontSize: 12, color: Colors.grey[600]),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _InstructionCard extends StatelessWidget {
  final InstructionModel instruction;
  final String severity;

  const _InstructionCard({required this.instruction, required this.severity});

  Color _severityColor(String label) {
    final l = label.toLowerCase();
    if (l.contains('high') || l.contains('شديد')) return Colors.red;
    if (l.contains('average') || l.contains('متوسط')) return Colors.orange;
    if (l.contains('low') || l.contains('بسيط') || l.contains('خفيف'))
      return Colors.green;
    return Colors.blue;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final severityColor = _severityColor(instruction.severityLabel);

    return Container(
      margin: const EdgeInsets.only(bottom: 20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
        boxShadow: [
          BoxShadow(
            color: severityColor.withOpacity(0.08),
            blurRadius: 20,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Theme(
        data: theme.copyWith(dividerColor: Colors.transparent),
        child: ExpansionTile(
          tilePadding: const EdgeInsets.all(20),
          childrenPadding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          initiallyExpanded: false,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
          ),
          title: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: severityColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  Icons.warning_amber_rounded,
                  color: severityColor,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      instruction.subscaleTitle,
                      style: GoogleFonts.cairo(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: theme.textTheme.bodyLarge?.color,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: severityColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            instruction.severityLabel,
                            style: GoogleFonts.cairo(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: severityColor,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'نعم: ${instruction.yesCount}/${instruction.totalQuestions}',
                          style: GoogleFonts.cairo(
                            fontSize: 11,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          children: [
            if (instruction.generalContent.isNotEmpty) ...[
              _MarkdownSection(
                title: 'إرشادات عامة',
                color: theme.colorScheme.onPrimary,
                content: instruction.generalContent,
              ),
              const SizedBox(height: 16),
            ],
            if (instruction.severityContent.isNotEmpty) ...[
              _MarkdownSection(
                title: 'إرشادات ${instruction.severityLabel}',
                color: severityColor,
                content: instruction.severityContent,
              ),
            ],
            if (!instruction.hasInstruction) ...[
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.amber.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.amber.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.info_outline,
                      color: Colors.amber[700],
                      size: 20,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'لم تتم إضافة إرشادات لهذا المجال بعد',
                        style: GoogleFonts.cairo(
                          fontSize: 13,
                          color: Colors.amber[800],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _MarkdownSection extends StatelessWidget {
  final String title;
  final Color color;
  final String content;

  const _MarkdownSection({
    required this.title,
    required this.color,
    required this.content,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          decoration: BoxDecoration(
            color: color.withOpacity(0.08),
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: color.withOpacity(0.2)),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.bookmark, size: 16, color: color),
              const SizedBox(width: 6),
              Text(
                title,
                style: GoogleFonts.cairo(
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                  color: color,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.grey[50],
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.grey[200]!),
          ),
          child: Directionality(
            textDirection: TextDirection.rtl,
            child: MarkdownBody(
              data: content,
              selectable: true,
              styleSheet: MarkdownStyleSheet(
                h2: GoogleFonts.cairo(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: color,
                ),
                h3: GoogleFonts.cairo(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                ),
                p: GoogleFonts.cairo(fontSize: 14, height: 1.6),
                listBullet: GoogleFonts.cairo(fontSize: 14),
                tableBody: GoogleFonts.cairo(fontSize: 12),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
