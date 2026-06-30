class ChildModel {
  final int id;
  final String name;
  final String gender;
  final DateTime dateOfBirth;
  final String? type; // VERBAL, NON_VERBAL, BOTH
  final int parentId;

  ChildModel({
    required this.id,
    required this.name,
    required this.gender,
    required this.dateOfBirth,
    this.type,
    required this.parentId,
  });

  factory ChildModel.fromJson(Map<String, dynamic> json) {
    final dobStr = json['dob'] as String;
    DateTime parsedDob;
    if (dobStr.contains('T')) {
      final utcDob = DateTime.parse(dobStr);
      parsedDob = DateTime(
        utcDob.toLocal().year,
        utcDob.toLocal().month,
        utcDob.toLocal().day,
      );
    } else {
      parsedDob = DateTime.parse(dobStr);
    }

    return ChildModel(
      id: json['id'],
      name: json['name'],
      gender: json['gender'],
      dateOfBirth: parsedDob,
      type: json['type'],
      parentId: json['parent_id'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'gender': gender,
      'dob': dateOfBirth.toIso8601String(),
      'type': type,
      'parent_id': parentId,
    };
  }

  int get age {
    final now = DateTime.now();
    int age = now.year - dateOfBirth.year;
    if (now.month < dateOfBirth.month ||
        (now.month == dateOfBirth.month && now.day < dateOfBirth.day)) {
      age--;
    }
    return age;
  }

  String get typeLabel {
    if (type == 'VERBAL') return 'ناطق';
    if (type == 'NON_VERBAL') return 'غير ناطق';
    return 'غير محدد';
  }

  String get ageLabel {
    final computedAge = age;
    if (computedAge == 1) return 'سنة واحدة';
    if (computedAge == 2) return 'سنتان';
    if (computedAge >= 3 && computedAge <= 10) return '$computedAge سنوات';
    return '$computedAge سنة';
  }
}
