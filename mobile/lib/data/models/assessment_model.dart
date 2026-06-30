class AssessmentModel {
  final int id;
  final int childId;
  final int versionId;
  final DateTime dateTaken;
  final int totalRawScore;
  final int totalWeightedScore;
  final String finalSeverity;
  final String percentileRank;

  AssessmentModel({
    required this.id,
    required this.childId,
    required this.versionId,
    required this.dateTaken,
    required this.totalRawScore,
    required this.totalWeightedScore,
    required this.finalSeverity,
    required this.percentileRank,
  });

  factory AssessmentModel.fromJson(Map<String, dynamic> json) {
    return AssessmentModel(
      id: json['id'],
      childId: json['child_id'],
      versionId: json['version_id'],
      dateTaken: DateTime.parse(json['date_taken']),
      totalRawScore: json['total_raw_score'],
      totalWeightedScore: json['total_weighted_score'],
      finalSeverity: json['final_severity'],
      percentileRank: json['percentile_rank'],
    );
  }
}
