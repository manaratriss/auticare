import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import '../providers/assessment_provider.dart';
import 'results_screen.dart';
import '../../data/datasources/assessment_remote_datasource.dart';

class HistoryScreen extends ConsumerWidget {
  final int childId;
  const HistoryScreen({super.key, required this.childId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final historyAsync = ref.watch(assessmentHistoryProvider(childId));

    return Scaffold(
      appBar: AppBar(title: const Text('سجل التقييمات')),
      body: historyAsync.when(
        data: (history) {
          if (history.isEmpty) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.history, size: 80, color: Colors.grey[300]),
                  const SizedBox(height: 16),
                  Text(
                    'لا توجد تقييمات سابقة',
                    style: GoogleFonts.cairo(
                      color: Colors.grey[600],
                      fontSize: 18,
                    ),
                  ),
                ],
              ),
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: history.length,
            itemBuilder: (context, index) {
              final item = history[index];
              final date = DateTime.parse(item['date_taken']);
              final severity = item['final_severity'] ?? 'N/A';
              final score = item['total_weighted_score'] ?? 0;
              final percentile = item['percentile_rank'] ?? 'N/A';
              final severityColor = _getSeverityColor(severity);

              return Card(
                margin: const EdgeInsets.only(bottom: 16),
                child: InkWell(
                  onTap: () {
                    // Navigate to results screen with this data
                    // We need to map dynamic json to AssessmentResultModel
                    final resultModel = AssessmentResultModel(
                      assessmentId: item['id'],
                      severity: severity,
                      percentile: percentile,
                      autismIndex:
                          (item['autism_index'] as num?)?.toDouble() ?? 0.0,
                    );
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => ResultsScreen(result: resultModel),
                      ),
                    );
                  },
                  borderRadius: BorderRadius.circular(16),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              DateFormat('yyyy/MM/dd', 'en').format(date),
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: severityColor.withOpacity(0.1),
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                severity,
                                style: GoogleFonts.cairo(
                                  color: severityColor,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 14,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const Divider(height: 24),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceAround,
                          children: [
                            _buildHistoryInfo('النتيجة', '$score'),
                            _buildHistoryInfo('المئوية', percentile),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('خطأ: $err')),
      ),
    );
  }

  Widget _buildHistoryInfo(String label, String value) {
    return Column(
      children: [
        Text(
          label,
          style: GoogleFonts.cairo(color: Colors.grey[600], fontSize: 14),
        ),
        Text(
          value,
          style: GoogleFonts.cairo(fontWeight: FontWeight.bold, fontSize: 18),
        ),
      ],
    );
  }

  Color _getSeverityColor(String severity) {
    if (severity.contains('High') || severity.contains('Severe'))
      return Colors.red;
    if (severity.contains('Moderate')) return Colors.orange;
    if (severity.contains('Low') || severity.contains('Mild'))
      return Colors.amber;
    return Colors.green;
  }
}
