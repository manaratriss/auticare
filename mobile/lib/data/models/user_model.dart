import '../../domain/entities/user_entity.dart';

class UserModel extends UserEntity {
  UserModel({
    required int id,
    required String name,
    required String email,
    required String role,
    required String token,
  }) : super(id: id, name: name, email: email, role: role, token: token);

  
  
factory UserModel.fromJson(Map<String, dynamic> json) {
    // نتأكد أن json['user'] موجود، إذا لم يوجد نستخدم {} لكي لا ينهار التطبيق
    final userData = json['user'] ?? {}; 
    
    return UserModel(
      id: userData['id'] ?? 0, 
      name: userData['name'] ?? 'غير معروف',
      email: userData['email'] ?? '',
      role: userData['role'] ?? 'user',
      token: json['token'] ?? '', // التوكن موجود في المستوى الأول
    );
}
}