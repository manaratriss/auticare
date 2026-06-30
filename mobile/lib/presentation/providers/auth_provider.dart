// import 'dart:async';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:dio/dio.dart';
// import '../../data/datasources/auth_remote_datasource.dart';
// import '../../data/repositories/auth_repository_impl.dart';
// import '../../domain/entities/user_entity.dart';

// final dioProvider = Provider((ref) {
//   final dio = Dio();
//   dio.interceptors.add(
//     InterceptorsWrapper(
//       onRequest: (options, handler) {
//         final user = ref.read(authStateProvider).value;
//         if (user?.token != null) {
//           options.headers['Authorization'] = 'Bearer ${user!.token}';
//         }
//         return handler.next(options);
//       },
//     ),
//   );
//   return dio;
// });

// final authRemoteDataSourceProvider = Provider((ref) {
//   return AuthRemoteDataSource(ref.read(dioProvider));
// });

// final authRepositoryProvider = Provider((ref) {
//   return AuthRepositoryImpl(ref.read(authRemoteDataSourceProvider));
// });

// final authStateProvider = AsyncNotifierProvider<AuthNotifier, UserEntity?>(
//   AuthNotifier.new,
// );

// class AuthNotifier extends AsyncNotifier<UserEntity?> {
//   @override
//   FutureOr<UserEntity?> build() {
//     return null; // Initial state is null (not logged in)
//   }

//   Future<void> login(String email, String password) async {
//     state = const AsyncLoading();
//     state = await AsyncValue.guard(() async {
//       return await ref.read(authRepositoryProvider).login(email, password);
//     });
//   }

//   Future<void> register(
//     String name,
//     String email,
//     String password,
//     String role,
//   ) async {
//     state = const AsyncLoading();
//     state = await AsyncValue.guard(() async {
//       return await ref
//           .read(authRepositoryProvider)
//           .register(name, email, password, role);
//     });
//   }

//   void logout() {
//     state = const AsyncData(null);
//   }
// }
// import 'dart:async';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:dio/dio.dart';
// import '../../data/datasources/auth_remote_datasource.dart';
// import '../../data/repositories/auth_repository_impl.dart';
// import '../../domain/entities/user_entity.dart';

// final dioProvider = Provider((ref) {
//   final dio = Dio();
//   dio.interceptors.add(
//     InterceptorsWrapper(
//       onRequest: (options, handler) {
//         // حماية إضافية: التأكد من أن الحالة بيانات وليست null
//         final authState = ref.read(authStateProvider);
//         if (authState is AsyncData && authState.value?.token != null) {
//           options.headers['Authorization'] = 'Bearer ${authState.value!.token}';
//         }
//         return handler.next(options);
//       },
//     ),
//   );
//   return dio;
// });

// final authRemoteDataSourceProvider = Provider((ref) {
//   return AuthRemoteDataSource(ref.read(dioProvider));
// });

// final authRepositoryProvider = Provider((ref) {
//   return AuthRepositoryImpl(ref.read(authRemoteDataSourceProvider));
// });

// final authStateProvider = AsyncNotifierProvider<AuthNotifier, UserEntity?>(
//   AuthNotifier.new,
// );

// class AuthNotifier extends AsyncNotifier<UserEntity?> {
//   @override
//   FutureOr<UserEntity?> build() {
//     return null; 
//   }

//   Future<void> login(String email, String password) async {
//     state = const AsyncLoading();
//     // نستخدم guard لالتقاط أي خطأ في التحويل (Parsing)
//     state = await AsyncValue.guard(() async {
//       final user = await ref.read(authRepositoryProvider).login(email, password);
//       // إذا كان user هو null، سنعيد null للـ state بدلاً من إحداث خطأ
//       return user;
//     });
//   }

//   Future<void> register(
//     String name,
//     String email,
//     String password,
//     String role,
//   ) async {
//     state = const AsyncLoading();
//     state = await AsyncValue.guard(() async {
//       return await ref
//           .read(authRepositoryProvider)
//           .register(name, email, password, role);
//     });
//   }

//   void logout() {
//     state = const AsyncData(null);
//   }
// }

// import 'dart:async';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:dio/dio.dart';
// import 'package:google_sign_in/google_sign_in.dart';
// import '../../data/datasources/auth_remote_datasource.dart';
// import '../../data/repositories/auth_repository_impl.dart';
// import '../../domain/entities/user_entity.dart';
// import '../../core/constants.dart';

// final dioProvider = Provider((ref) {
//   final dio = Dio();
//   dio.interceptors.add(
//     InterceptorsWrapper(
//       onRequest: (options, handler) {
//         final authState = ref.read(authStateProvider);
//         if (authState is AsyncData && authState.value?.token != null) {
//           options.headers['Authorization'] = 'Bearer ${authState.value!.token}';
//         }
//         return handler.next(options);
//       },
//     ),
//   );
//   return dio;
// });

// final authRemoteDataSourceProvider = Provider((ref) {
//   return AuthRemoteDataSource(ref.read(dioProvider));
// });

// final authRepositoryProvider = Provider((ref) {
//   return AuthRepositoryImpl(ref.read(authRemoteDataSourceProvider));
// });

// final authStateProvider = AsyncNotifierProvider<AuthNotifier, UserEntity?>(
//   AuthNotifier.new,
// );

// class AuthNotifier extends AsyncNotifier<UserEntity?> {
//   final GoogleSignIn _googleSignIn = GoogleSignIn(
//     scopes: ['email', 'profile'],
//   );

//   @override
//   FutureOr<UserEntity?> build() {
//     return null;
//   }

//   Future<void> login(String email, String password) async {
//     state = const AsyncLoading();
//     state = await AsyncValue.guard(() async {
//       return await ref.read(authRepositoryProvider).login(email, password);
//     });
//   }

//   Future<void> register(String name, String email, String password, String role) async {
//     state = const AsyncLoading();
//     state = await AsyncValue.guard(() async {
//       return await ref.read(authRepositoryProvider).register(name, email, password, role);
//     });
//   }

//   Future<void> loginWithGoogle() async {
//     state = const AsyncLoading();
//     try {
//       final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();
//       if (googleUser == null) {
//         state = const AsyncData(null);
//         return;
//       }

//       final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
//       final String? idToken = googleAuth.idToken;

//       if (idToken == null) {
//         state = AsyncError('Failed to get ID token', StackTrace.current);
//         return;
//       }

//       final dio = ref.read(dioProvider);
//       final response = await dio.post(
//         '${AppConstants.apiBaseUrl}/auth/google',
//         data: {'idToken': idToken},
//       );

//       final data = response.data;
//       final user = UserEntity(
//         id: data['user']['id'],
//         name: data['user']['name'],
//         email: data['user']['email'],
//         role: data['user']['role'],
//         token: data['token'],
//       );

//       state = AsyncData(user);
//     } catch (e) {
//       state = AsyncError(e, StackTrace.current);
//     }
//   }

//   void logout() {
//     _googleSignIn.signOut();
//     state = const AsyncData(null);
//   }
// }

import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import 'package:google_sign_in/google_sign_in.dart';
import '../../data/datasources/auth_remote_datasource.dart';
import '../../data/repositories/auth_repository_impl.dart';
import '../../domain/entities/user_entity.dart';
import '../../core/constants.dart';

final dioProvider = Provider((ref) {
  final dio = Dio();
  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        final authState = ref.read(authStateProvider);
        if (authState is AsyncData && authState.value?.token != null) {
          options.headers['Authorization'] = 'Bearer ${authState.value!.token}';
        }
        return handler.next(options);
      },
    ),
  );
  return dio;
});

final authRemoteDataSourceProvider = Provider((ref) {
  return AuthRemoteDataSource(ref.read(dioProvider));
});

final authRepositoryProvider = Provider((ref) {
  return AuthRepositoryImpl(ref.read(authRemoteDataSourceProvider));
});

final authStateProvider = AsyncNotifierProvider<AuthNotifier, UserEntity?>(
  AuthNotifier.new,
);

class AuthNotifier extends AsyncNotifier<UserEntity?> {
  final GoogleSignIn _googleSignIn = GoogleSignIn(
    // clientId: '930500517943-vkoqro5821g3qnuoitojj3v4m4os56n3.apps.googleusercontent.com',

  clientId: '930500517943-najmu0fngk1kgu23ol7o9ehsiafo8lsg.apps.googleusercontent.com',

    scopes: ['email', 'profile'],
  );

  @override
  FutureOr<UserEntity?> build() {
    return null;
  }

  Future<void> login(String email, String password) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      return await ref.read(authRepositoryProvider).login(email, password);
    });
  }

  Future<void> register(String name, String email, String password, String role) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      return await ref.read(authRepositoryProvider).register(name, email, password, role);
    });
  }

  Future<void> loginWithGoogle() async {
    state = const AsyncLoading();
    try {
      final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();
      if (googleUser == null) {
        state = const AsyncData(null);
        return;
      }

      final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
      final String? idToken = googleAuth.idToken;

      if (idToken == null) {
        state = AsyncError('Failed to get ID token', StackTrace.current);
        return;
      }

      final dio = ref.read(dioProvider);
      final response = await dio.post(
        '${AppConstants.apiBaseUrl}/auth/google',
        data: {'idToken': idToken},
      );

      final data = response.data;
      final user = UserEntity(
        id: data['user']['id'],
        name: data['user']['name'],
        email: data['user']['email'],
        role: data['user']['role'],
        token: data['token'],
      );

      state = AsyncData(user);
    } catch (e) {
      state = AsyncError(e, StackTrace.current);
    }
  }

  void logout() {
    _googleSignIn.signOut();
    state = const AsyncData(null);
  }
}