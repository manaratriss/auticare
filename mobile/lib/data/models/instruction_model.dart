class InstructionModel {
  final int subscaleId;
  final String subscaleTitle;
  final String generalContent;
  final String severityContent;
  final String severityLabel;
  final int yesCount;
  final int totalQuestions;
  final bool hasInstruction;

  InstructionModel({
    required this.subscaleId,
    required this.subscaleTitle,
    required this.generalContent,
    required this.severityContent,
    required this.severityLabel,
    required this.yesCount,
    required this.totalQuestions,
    required this.hasInstruction,
  });

  factory InstructionModel.fromJson(Map<String, dynamic> json) {
    return InstructionModel(
      subscaleId: json['subscale_id'],
      subscaleTitle: json['subscale_title'] ?? '',
      generalContent: json['general_content'] ?? '',
      severityContent: json['severity_content'] ?? '',
      severityLabel: json['severity_label'] ?? '',
      yesCount: json['yes_count'] ?? 0,
      totalQuestions: json['total_questions'] ?? 0,
      hasInstruction: json['has_instruction'] ?? false,
    );
  }
}

class InstructionsResult {
  final String severity;
  final List<InstructionModel> instructions;

  InstructionsResult({required this.severity, required this.instructions});

  factory InstructionsResult.fromJson(Map<String, dynamic> json) {
    return InstructionsResult(
      severity: json['severity'] ?? '',
      instructions: (json['instructions'] as List<dynamic>)
          .map((e) => InstructionModel.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
