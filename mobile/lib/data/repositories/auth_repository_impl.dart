import '../../domain/entities/user_entity.dart';
import '../datasources/auth_remote_datasource.dart';

class AuthRepositoryImpl {
  final AuthRemoteDataSource remoteDataSource;

  AuthRepositoryImpl(this.remoteDataSource);

  Future<UserEntity> login(String email, String password) async {
    return await remoteDataSource.login(email, password);
  }

  Future<UserEntity> register(
    String name,
    String email,
    String password,
    String role,
  ) async {
    return await remoteDataSource.register(name, email, password, role);
  }
}
