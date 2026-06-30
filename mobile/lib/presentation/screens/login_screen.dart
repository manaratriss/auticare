// // import 'package:flutter/material.dart';
// // import 'package:flutter_riverpod/flutter_riverpod.dart';
// // import 'package:google_fonts/google_fonts.dart';
// // import 'package:dio/dio.dart';
// // import '../providers/auth_provider.dart';
// // import 'register_screen.dart';
// // import 'main_screen.dart';
// // import '../../core/constants.dart';

// // class LoginScreen extends ConsumerStatefulWidget {
// //   const LoginScreen({super.key});

// //   @override
// //   ConsumerState<LoginScreen> createState() => _LoginScreenState();
// // }

// // class _LoginScreenState extends ConsumerState<LoginScreen> {
// //   final _emailController = TextEditingController();
// //   final _passwordController = TextEditingController();
// //   final _formKey = GlobalKey<FormState>();

// //   @override
// //   Widget build(BuildContext context) {
// //     final authState = ref.watch(authStateProvider);
// //     final theme = Theme.of(context);

// //     ref.listen(authStateProvider, (previous, next) {
// //       next.whenOrNull(
// //         data: (user) {
// //           if (user != null) {
// //             Navigator.of(context).pushReplacement(
// //               MaterialPageRoute(builder: (_) => const MainScreen()),
// //             );
// //           }
// //         },
// //         error: (err, stack) {
// //           ScaffoldMessenger.of(context).showSnackBar(
// //             SnackBar(
// //               content: Text(
// //                 'خطأ: ${err.toString()}',
// //                 style: const TextStyle(color: Colors.white),
// //               ),
// //               backgroundColor: Colors.red,
// //             ),
// //           );
// //         },
// //       );
// //     });

// //     return Scaffold(
// //       body: Stack(
// //         children: [
// //           Positioned.fill(
// //             child: Container(
// //               decoration: BoxDecoration(
// //                 gradient: LinearGradient(
// //                   begin: Alignment.topCenter,
// //                   end: Alignment.bottomCenter,
// //                   colors: [
// //                     theme.colorScheme.primary.withOpacity(0.35),
// //                     theme.scaffoldBackgroundColor,
// //                   ],
// //                 ),
// //               ),
// //             ),
// //           ),
// //           Positioned(
// //             top: -50,
// //             right: -50,
// //             child: Container(
// //               width: 200,
// //               height: 200,
// //               decoration: BoxDecoration(
// //                 shape: BoxShape.circle,
// //                 color: theme.colorScheme.secondary.withOpacity(0.15),
// //               ),
// //             ),
// //           ),
// //           Positioned(
// //             bottom: -80,
// //             left: -80,
// //             child: Container(
// //               width: 250,
// //               height: 250,
// //               decoration: BoxDecoration(
// //                 shape: BoxShape.circle,
// //                 color: theme.colorScheme.primary.withOpacity(0.2),
// //               ),
// //             ),
// //           ),
// //           Center(
// //             child: SingleChildScrollView(
// //               padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 40.0),
// //               child: Column(
// //                 mainAxisAlignment: MainAxisAlignment.center,
// //                 children: [
// //                   Container(
// //                     padding: const EdgeInsets.all(20),
// //                     decoration: BoxDecoration(
// //                       color: Colors.white,
// //                       shape: BoxShape.circle,
// //                       boxShadow: [
// //                         BoxShadow(
// //                           color: theme.colorScheme.onPrimary.withOpacity(0.1),
// //                           blurRadius: 25,
// //                           spreadRadius: 3,
// //                           offset: const Offset(0, 4),
// //                         ),
// //                       ],
// //                     ),
// //                     child: Image.asset('assets/logo.png', height: 125, width: 125, fit: BoxFit.contain),
// //                   ),
// //                   const SizedBox(height: 24),
// //                   Text(
// //                     'أوتي كير',
// //                     textAlign: TextAlign.center,
// //                     style: GoogleFonts.cairo(fontSize: 34, fontWeight: FontWeight.w900, color: theme.colorScheme.onPrimary, letterSpacing: 1.0),
// //                   ),
// //                   const SizedBox(height: 4),
// //                   Text(
// //                     'رفيقك في رحلة التقييم والتأهيل',
// //                     textAlign: TextAlign.center,
// //                     style: GoogleFonts.cairo(fontSize: 16, fontWeight: FontWeight.w500, color: theme.colorScheme.onPrimary.withOpacity(0.65)),
// //                   ),
// //                   const SizedBox(height: 36),
// //                   Container(
// //                     padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 30),
// //                     decoration: BoxDecoration(
// //                       color: Colors.white,
// //                       borderRadius: BorderRadius.circular(28),
// //                       border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
// //                       boxShadow: [
// //                         BoxShadow(color: theme.primaryColor.withOpacity(0.08), blurRadius: 30, offset: const Offset(0, 10)),
// //                       ],
// //                     ),
// //                     child: Form(
// //                       key: _formKey,
// //                       child: Column(
// //                         crossAxisAlignment: CrossAxisAlignment.stretch,
// //                         children: [
// //                           TextFormField(
// //                             controller: _emailController,
// //                             keyboardType: TextInputType.emailAddress,
// //                             decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
// //                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال البريد الإلكتروني' : null,
// //                           ),
// //                           const SizedBox(height: 20),
// //                           TextFormField(
// //                             controller: _passwordController,
// //                             decoration: const InputDecoration(labelText: 'كلمة المرور', prefixIcon: Icon(Icons.lock_outline)),
// //                             obscureText: true,
// //                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال كلمة المرور' : null,
// //                           ),
// //                           const SizedBox(height: 8),
// //                           Align(
// //                             alignment: Alignment.centerLeft,
// //                             child: TextButton(
// //                               onPressed: () {
// //                                 Navigator.of(context).push(
// //                                   MaterialPageRoute(builder: (_) => const ForgotPasswordScreen()),
// //                                 );
// //                               },
// //                               child: Text(
// //                                 'نسيت كلمة المرور؟',
// //                                 style: GoogleFonts.cairo(
// //                                   color: theme.colorScheme.onPrimary.withOpacity(0.7),
// //                                   fontSize: 13,
// //                                 ),
// //                               ),
// //                             ),
// //                           ),
// //                           const SizedBox(height: 16),
// //                           Container(
// //                             height: 56,
// //                             decoration: BoxDecoration(
// //                               borderRadius: BorderRadius.circular(16),
// //                               gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //                               boxShadow: [
// //                                 BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.2), blurRadius: 10, offset: const Offset(0, 4)),
// //                               ],
// //                             ),
// //                             child: ElevatedButton(
// //                               style: ElevatedButton.styleFrom(
// //                                 backgroundColor: Colors.transparent,
// //                                 shadowColor: Colors.transparent,
// //                                 shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
// //                               ),
// //                               onPressed: authState.isLoading
// //                                   ? null
// //                                   : () {
// //                                       if (_formKey.currentState!.validate()) {
// //                                         ref.read(authStateProvider.notifier).login(_emailController.text, _passwordController.text);
// //                                       }
// //                                     },
// //                               child: authState.isLoading
// //                                   ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
// //                                   : const Text('تسجيل الدخول', style: TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //                             ),
// //                           ),
// //                         ],
// //                       ),
// //                     ),
// //                   ),
// //                   const SizedBox(height: 24),
// //                   TextButton(
// //                     onPressed: () {
// //                       Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterScreen()));
// //                     },
// //                     child: RichText(
// //                       text: TextSpan(
// //                         text: 'لا تملك حساباً؟ ',
// //                         style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.6), fontSize: 14),
// //                         children: [
// //                           TextSpan(
// //                             text: 'سجل الآن',
// //                             style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary, fontWeight: FontWeight.bold, fontSize: 14),
// //                           ),
// //                         ],
// //                       ),
// //                     ),
// //                   ),
// //                 ],
// //               ),
// //             ),
// //           ),
// //         ],
// //       ),
// //     );
// //   }
// // }

// // // ========== شاشة نسيت كلمة المرور ==========
// // class ForgotPasswordScreen extends StatefulWidget {
// //   const ForgotPasswordScreen({super.key});

// //   @override
// //   State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
// // }

// // class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
// //   final _emailController = TextEditingController();
// //   bool _isLoading = false;
// //   bool _sent = false;

// //   Future<void> _sendResetEmail() async {
// //     final email = _emailController.text.trim();
// //     if (email.isEmpty) return;

// //     setState(() => _isLoading = true);
// //     try {
// //       final dio = Dio();
// //       await dio.post(
// //         '${AppConstants.apiBaseUrl}/auth/forgot-password',
// //         data: {'email': email},
// //       );
// //       setState(() => _sent = true);
// //     } catch (e) {
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('حدث خطأ، تأكد من البريد الإلكتروني'), backgroundColor: Colors.red),
// //       );
// //     } finally {
// //       setState(() => _isLoading = false);
// //     }
// //   }

// //   @override
// //   Widget build(BuildContext context) {
// //     final theme = Theme.of(context);
// //     return Scaffold(
// //       appBar: AppBar(title: Text('نسيت كلمة المرور', style: GoogleFonts.cairo())),
// //       body: Padding(
// //         padding: const EdgeInsets.all(24),
// //         child: _sent
// //             ? Center(
// //                 child: Column(
// //                   mainAxisAlignment: MainAxisAlignment.center,
// //                   children: [
// //                     Icon(Icons.mark_email_read_outlined, size: 80, color: theme.colorScheme.onPrimary),
// //                     const SizedBox(height: 24),
// //                     Text('تم الإرسال!', style: GoogleFonts.cairo(fontSize: 24, fontWeight: FontWeight.bold, color: theme.colorScheme.onPrimary)),
// //                     const SizedBox(height: 12),
// //                     Text('تحقق من بريدك الإلكتروني واتبع التعليمات', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 16)),
// //                   ],
// //                 ),
// //               )
// //             : Column(
// //                 crossAxisAlignment: CrossAxisAlignment.stretch,
// //                 children: [
// //                   const SizedBox(height: 20),
// //                   Text('أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور',
// //                       style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
// //                   const SizedBox(height: 32),
// //                   TextFormField(
// //                     controller: _emailController,
// //                     keyboardType: TextInputType.emailAddress,
// //                     decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
// //                   ),
// //                   const SizedBox(height: 24),
// //                   Container(
// //                     height: 56,
// //                     decoration: BoxDecoration(
// //                       borderRadius: BorderRadius.circular(16),
// //                       gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //                     ),
// //                     child: ElevatedButton(
// //                       style: ElevatedButton.styleFrom(
// //                         backgroundColor: Colors.transparent,
// //                         shadowColor: Colors.transparent,
// //                         shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
// //                       ),
// //                       onPressed: _isLoading ? null : _sendResetEmail,
// //                       child: _isLoading
// //                           ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
// //                           : Text('إرسال', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //                     ),
// //                   ),
// //                 ],
// //               ),
// //       ),
// //     );
// //   }
// // }
// // import 'package:flutter/material.dart';
// // import 'package:flutter_riverpod/flutter_riverpod.dart';
// // import 'package:google_fonts/google_fonts.dart';
// // import 'package:dio/dio.dart';
// // import '../providers/auth_provider.dart';
// // import 'register_screen.dart';
// // import 'main_screen.dart';
// // import '../../core/constants.dart';

// // class LoginScreen extends ConsumerStatefulWidget {
// //   const LoginScreen({super.key});

// //   @override
// //   ConsumerState<LoginScreen> createState() => _LoginScreenState();
// // }

// // class _LoginScreenState extends ConsumerState<LoginScreen> {
// //   final _emailController = TextEditingController();
// //   final _passwordController = TextEditingController();
// //   final _formKey = GlobalKey<FormState>();

// //   @override
// //   Widget build(BuildContext context) {
// //     final authState = ref.watch(authStateProvider);
// //     final theme = Theme.of(context);

// //     ref.listen(authStateProvider, (previous, next) {
// //       next.whenOrNull(
// //         data: (user) {
// //           if (user != null) {
// //             Navigator.of(context).pushReplacement(
// //               MaterialPageRoute(builder: (_) => const MainScreen()),
// //             );
// //           }
// //         },
// //         error: (err, stack) {
// //           ScaffoldMessenger.of(context).showSnackBar(
// //             SnackBar(
// //               content: Text('خطأ: ${err.toString()}', style: const TextStyle(color: Colors.white)),
// //               backgroundColor: Colors.red,
// //             ),
// //           );
// //         },
// //       );
// //     });

// //     return Scaffold(
// //       body: Stack(
// //         children: [
// //           Positioned.fill(
// //             child: Container(
// //               decoration: BoxDecoration(
// //                 gradient: LinearGradient(
// //                   begin: Alignment.topCenter,
// //                   end: Alignment.bottomCenter,
// //                   colors: [
// //                     theme.colorScheme.primary.withOpacity(0.35),
// //                     theme.scaffoldBackgroundColor,
// //                   ],
// //                 ),
// //               ),
// //             ),
// //           ),
// //           Positioned(top: -50, right: -50, child: Container(width: 200, height: 200, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.secondary.withOpacity(0.15)))),
// //           Positioned(bottom: -80, left: -80, child: Container(width: 250, height: 250, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.primary.withOpacity(0.2)))),
// //           Center(
// //             child: SingleChildScrollView(
// //               padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 40.0),
// //               child: Column(
// //                 mainAxisAlignment: MainAxisAlignment.center,
// //                 children: [
// //                   Container(
// //                     padding: const EdgeInsets.all(20),
// //                     decoration: BoxDecoration(
// //                       color: Colors.white,
// //                       shape: BoxShape.circle,
// //                       boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.1), blurRadius: 25, spreadRadius: 3, offset: const Offset(0, 4))],
// //                     ),
// //                     child: Image.asset('assets/logo.png', height: 125, width: 125, fit: BoxFit.contain),
// //                   ),
// //                   const SizedBox(height: 24),
// //                   Text('أوتي كير', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 34, fontWeight: FontWeight.w900, color: theme.colorScheme.onPrimary, letterSpacing: 1.0)),
// //                   const SizedBox(height: 4),
// //                   Text('رفيقك في رحلة التقييم والتأهيل', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 16, fontWeight: FontWeight.w500, color: theme.colorScheme.onPrimary.withOpacity(0.65))),
// //                   const SizedBox(height: 36),
// //                   Container(
// //                     padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 30),
// //                     decoration: BoxDecoration(
// //                       color: Colors.white,
// //                       borderRadius: BorderRadius.circular(28),
// //                       border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
// //                       boxShadow: [BoxShadow(color: theme.primaryColor.withOpacity(0.08), blurRadius: 30, offset: const Offset(0, 10))],
// //                     ),
// //                     child: Form(
// //                       key: _formKey,
// //                       child: Column(
// //                         crossAxisAlignment: CrossAxisAlignment.stretch,
// //                         children: [
// //                           TextFormField(
// //                             controller: _emailController,
// //                             keyboardType: TextInputType.emailAddress,
// //                             decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
// //                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال البريد الإلكتروني' : null,
// //                           ),
// //                           const SizedBox(height: 20),
// //                           TextFormField(
// //                             controller: _passwordController,
// //                             decoration: const InputDecoration(labelText: 'كلمة المرور', prefixIcon: Icon(Icons.lock_outline)),
// //                             obscureText: true,
// //                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال كلمة المرور' : null,
// //                           ),
// //                           const SizedBox(height: 8),
// //                           Align(
// //                             alignment: Alignment.centerLeft,
// //                             child: TextButton(
// //                               onPressed: () {
// //                                 Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ForgotPasswordScreen()));
// //                               },
// //                               child: Text('نسيت كلمة المرور؟', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.7), fontSize: 13)),
// //                             ),
// //                           ),
// //                           const SizedBox(height: 16),
// //                           Container(
// //                             height: 56,
// //                             decoration: BoxDecoration(
// //                               borderRadius: BorderRadius.circular(16),
// //                               gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //                               boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.2), blurRadius: 10, offset: const Offset(0, 4))],
// //                             ),
// //                             child: ElevatedButton(
// //                               style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
// //                               onPressed: authState.isLoading ? null : () {
// //                                 if (_formKey.currentState!.validate()) {
// //                                   ref.read(authStateProvider.notifier).login(_emailController.text, _passwordController.text);
// //                                 }
// //                               },
// //                               child: authState.isLoading
// //                                   ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
// //                                   : const Text('تسجيل الدخول', style: TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //                             ),
// //                           ),
// //                         ],
// //                       ),
// //                     ),
// //                   ),
// //                   const SizedBox(height: 24),
// //                   TextButton(
// //                     onPressed: () {
// //                       Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterScreen()));
// //                     },
// //                     child: RichText(
// //                       text: TextSpan(
// //                         text: 'لا تملك حساباً؟ ',
// //                         style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.6), fontSize: 14),
// //                         children: [TextSpan(text: 'سجل الآن', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary, fontWeight: FontWeight.bold, fontSize: 14))],
// //                       ),
// //                     ),
// //                   ),
// //                 ],
// //               ),
// //             ),
// //           ),
// //         ],
// //       ),
// //     );
// //   }
// // }

// // // ========== شاشة نسيت كلمة المرور ==========
// // class ForgotPasswordScreen extends StatefulWidget {
// //   const ForgotPasswordScreen({super.key});

// //   @override
// //   State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
// // }

// // class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
// //   final _emailController = TextEditingController();
// //   bool _isLoading = false;

// //   Future<void> _sendCode() async {
// //     final email = _emailController.text.trim();
// //     if (email.isEmpty) return;
// //     setState(() => _isLoading = true);
// //     try {
// //       final dio = Dio();
// //       await dio.post('${AppConstants.apiBaseUrl}/auth/forgot-password', data: {'email': email});
// //       Navigator.of(context).push(
// //         MaterialPageRoute(builder: (_) => EnterCodeScreen(email: email)),
// //       );
// //     } catch (e) {
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('حدث خطأ، تأكد من البريد الإلكتروني'), backgroundColor: Colors.red),
// //       );
// //     } finally {
// //       setState(() => _isLoading = false);
// //     }
// //   }

// //   @override
// //   Widget build(BuildContext context) {
// //     final theme = Theme.of(context);
// //     return Scaffold(
// //       appBar: AppBar(title: Text('نسيت كلمة المرور', style: GoogleFonts.cairo())),
// //       body: Padding(
// //         padding: const EdgeInsets.all(24),
// //         child: Column(
// //           crossAxisAlignment: CrossAxisAlignment.stretch,
// //           children: [
// //             const SizedBox(height: 20),
// //             Text('أدخل بريدك الإلكتروني وسنرسل لك كود لاستعادة كلمة المرور', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
// //             const SizedBox(height: 32),
// //             TextFormField(
// //               controller: _emailController,
// //               keyboardType: TextInputType.emailAddress,
// //               decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
// //             ),
// //             const SizedBox(height: 24),
// //             Container(
// //               height: 56,
// //               decoration: BoxDecoration(
// //                 borderRadius: BorderRadius.circular(16),
// //                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //               ),
// //               child: ElevatedButton(
// //                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
// //                 onPressed: _isLoading ? null : _sendCode,
// //                 child: _isLoading
// //                     ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
// //                     : Text('إرسال الكود', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //               ),
// //             ),
// //           ],
// //         ),
// //       ),
// //     );
// //   }
// // }

// // // ========== شاشة إدخال الكود ==========
// // class EnterCodeScreen extends StatefulWidget {
// //   final String email;
// //   const EnterCodeScreen({super.key, required this.email});

// //   @override
// //   State<EnterCodeScreen> createState() => _EnterCodeScreenState();
// // }

// // class _EnterCodeScreenState extends State<EnterCodeScreen> {
// //   final _codeController = TextEditingController();
// //   bool _isLoading = false;

// //   void _verifyCode() {
// //     final code = _codeController.text.trim();
// //     if (code.length != 6) {
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('الكود يجب أن يكون 6 أرقام'), backgroundColor: Colors.red),
// //       );
// //       return;
// //     }
// //     Navigator.of(context).push(
// //       MaterialPageRoute(builder: (_) => ResetPasswordScreen(code: code)),
// //     );
// //   }

// //   @override
// //   Widget build(BuildContext context) {
// //     final theme = Theme.of(context);
// //     return Scaffold(
// //       appBar: AppBar(title: Text('أدخل الكود', style: GoogleFonts.cairo())),
// //       body: Padding(
// //         padding: const EdgeInsets.all(24),
// //         child: Column(
// //           crossAxisAlignment: CrossAxisAlignment.stretch,
// //           children: [
// //             const SizedBox(height: 20),
// //             Icon(Icons.mark_email_read_outlined, size: 80, color: theme.colorScheme.onPrimary),
// //             const SizedBox(height: 16),
// //             Text('تم إرسال كود إلى بريدك الإلكتروني', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
// //             Text(widget.email, style: GoogleFonts.cairo(fontSize: 14, fontWeight: FontWeight.bold, color: theme.colorScheme.onPrimary), textAlign: TextAlign.center),
// //             const SizedBox(height: 32),
// //             TextFormField(
// //               controller: _codeController,
// //               keyboardType: TextInputType.number,
// //               maxLength: 6,
// //               textAlign: TextAlign.center,
// //               style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold, letterSpacing: 8),
// //               decoration: InputDecoration(
// //                 labelText: 'الكود المكون من 6 أرقام',
// //                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
// //               ),
// //             ),
// //             const SizedBox(height: 24),
// //             Container(
// //               height: 56,
// //               decoration: BoxDecoration(
// //                 borderRadius: BorderRadius.circular(16),
// //                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //               ),
// //               child: ElevatedButton(
// //                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
// //                 onPressed: _isLoading ? null : _verifyCode,
// //                 child: Text('تأكيد', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //               ),
// //             ),
// //           ],
// //         ),
// //       ),
// //     );
// //   }
// // }

// // // ========== شاشة كلمة المرور الجديدة ==========
// // class ResetPasswordScreen extends StatefulWidget {
// //   final String code;
// //   const ResetPasswordScreen({super.key, required this.code});

// //   @override
// //   State<ResetPasswordScreen> createState() => _ResetPasswordScreenState();
// // }

// // class _ResetPasswordScreenState extends State<ResetPasswordScreen> {
// //   final _passwordController = TextEditingController();
// //   final _confirmController = TextEditingController();
// //   bool _isLoading = false;

// //   Future<void> _resetPassword() async {
// //     if (_passwordController.text != _confirmController.text) {
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('كلمتا المرور غير متطابقتين'), backgroundColor: Colors.red),
// //       );
// //       return;
// //     }
// //     setState(() => _isLoading = true);
// //     try {
// //       final dio = Dio();
// //       await dio.post('${AppConstants.apiBaseUrl}/auth/reset-password', data: {
// //         'code': widget.code,
// //         'newPassword': _passwordController.text,
// //       });
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('تم تغيير كلمة المرور بنجاح!'), backgroundColor: Colors.green),
// //       );
// //       Navigator.of(context).pushAndRemoveUntil(
// //         MaterialPageRoute(builder: (_) => const LoginScreen()),
// //         (route) => false,
// //       );
// //     } catch (e) {
// //       ScaffoldMessenger.of(context).showSnackBar(
// //         const SnackBar(content: Text('الكود غير صالح أو منتهي الصلاحية'), backgroundColor: Colors.red),
// //       );
// //     } finally {
// //       setState(() => _isLoading = false);
// //     }
// //   }

// //   @override
// //   Widget build(BuildContext context) {
// //     final theme = Theme.of(context);
// //     return Scaffold(
// //       appBar: AppBar(title: Text('كلمة المرور الجديدة', style: GoogleFonts.cairo())),
// //       body: Padding(
// //         padding: const EdgeInsets.all(24),
// //         child: Column(
// //           crossAxisAlignment: CrossAxisAlignment.stretch,
// //           children: [
// //             const SizedBox(height: 20),
// //             TextFormField(
// //               controller: _passwordController,
// //               obscureText: true,
// //               decoration: InputDecoration(
// //                 labelText: 'كلمة المرور الجديدة',
// //                 prefixIcon: const Icon(Icons.lock_outline),
// //                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
// //               ),
// //             ),
// //             const SizedBox(height: 16),
// //             TextFormField(
// //               controller: _confirmController,
// //               obscureText: true,
// //               decoration: InputDecoration(
// //                 labelText: 'تأكيد كلمة المرور',
// //                 prefixIcon: const Icon(Icons.lock_outline),
// //                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
// //               ),
// //             ),
// //             const SizedBox(height: 24),
// //             Container(
// //               height: 56,
// //               decoration: BoxDecoration(
// //                 borderRadius: BorderRadius.circular(16),
// //                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
// //               ),
// //               child: ElevatedButton(
// //                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
// //                 onPressed: _isLoading ? null : _resetPassword,
// //                 child: _isLoading
// //                     ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
// //                     : Text('تغيير كلمة المرور', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
// //               ),
// //             ),
// //           ],
// //         ),
// //       ),
// //     );
// //   }
// // }
// import 'package:flutter/material.dart';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:google_fonts/google_fonts.dart';
// import 'package:dio/dio.dart';
// import '../providers/auth_provider.dart';
// import 'register_screen.dart';
// import 'main_screen.dart';
// import '../../core/constants.dart';

// class LoginScreen extends ConsumerStatefulWidget {
//   const LoginScreen({super.key});

//   @override
//   ConsumerState<LoginScreen> createState() => _LoginScreenState();
// }

// class _LoginScreenState extends ConsumerState<LoginScreen> {
//   final _emailController = TextEditingController();
//   final _passwordController = TextEditingController();
//   final _formKey = GlobalKey<FormState>();

//   @override
//   Widget build(BuildContext context) {
//     final authState = ref.watch(authStateProvider);
//     final theme = Theme.of(context);

//     ref.listen(authStateProvider, (previous, next) {
//       next.whenOrNull(
//         data: (user) {
//           if (user != null) {
//             Navigator.of(context).pushReplacement(
//               MaterialPageRoute(builder: (_) => const MainScreen()),
//             );
//           }
//         },
//         error: (err, stack) {
//           ScaffoldMessenger.of(context).showSnackBar(
//             SnackBar(
//               content: Text('خطأ: ${err.toString()}', style: const TextStyle(color: Colors.white)),
//               backgroundColor: Colors.red,
//             ),
//           );
//         },
//       );
//     });

//     return Scaffold(
//       body: Stack(
//         children: [
//           Positioned.fill(
//             child: Container(
//               decoration: BoxDecoration(
//                 gradient: LinearGradient(
//                   begin: Alignment.topCenter,
//                   end: Alignment.bottomCenter,
//                   colors: [
//                     theme.colorScheme.primary.withOpacity(0.35),
//                     theme.scaffoldBackgroundColor,
//                   ],
//                 ),
//               ),
//             ),
//           ),
//           Positioned(top: -50, right: -50, child: Container(width: 200, height: 200, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.secondary.withOpacity(0.15)))),
//           Positioned(bottom: -80, left: -80, child: Container(width: 250, height: 250, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.primary.withOpacity(0.2)))),
//           Center(
//             child: SingleChildScrollView(
//               padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 40.0),
//               child: Column(
//                 mainAxisAlignment: MainAxisAlignment.center,
//                 children: [
//                   Container(
//                     padding: const EdgeInsets.all(20),
//                     decoration: BoxDecoration(
//                       color: Colors.white,
//                       shape: BoxShape.circle,
//                       boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.1), blurRadius: 25, spreadRadius: 3, offset: const Offset(0, 4))],
//                     ),
//                     child: Image.asset('assets/logo.png', height: 125, width: 125, fit: BoxFit.contain),
//                   ),
//                   const SizedBox(height: 24),
//                   Text('أوتي كير', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 34, fontWeight: FontWeight.w900, color: theme.colorScheme.onPrimary, letterSpacing: 1.0)),
//                   const SizedBox(height: 4),
//                   Text('رفيقك في رحلة التقييم والتأهيل', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 16, fontWeight: FontWeight.w500, color: theme.colorScheme.onPrimary.withOpacity(0.65))),
//                   const SizedBox(height: 36),
//                   Container(
//                     padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 30),
//                     decoration: BoxDecoration(
//                       color: Colors.white,
//                       borderRadius: BorderRadius.circular(28),
//                       border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
//                       boxShadow: [BoxShadow(color: theme.primaryColor.withOpacity(0.08), blurRadius: 30, offset: const Offset(0, 10))],
//                     ),
//                     child: Form(
//                       key: _formKey,
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.stretch,
//                         children: [
//                           TextFormField(
//                             controller: _emailController,
//                             keyboardType: TextInputType.emailAddress,
//                             decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
//                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال البريد الإلكتروني' : null,
//                           ),
//                           const SizedBox(height: 20),
//                           TextFormField(
//                             controller: _passwordController,
//                             decoration: const InputDecoration(labelText: 'كلمة المرور', prefixIcon: Icon(Icons.lock_outline)),
//                             obscureText: true,
//                             validator: (value) => value!.isEmpty ? 'الرجاء إدخال كلمة المرور' : null,
//                           ),
//                           const SizedBox(height: 8),
//                           Align(
//                             alignment: Alignment.centerLeft,
//                             child: TextButton(
//                               onPressed: () {
//                                 Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ForgotPasswordScreen()));
//                               },
//                               child: Text('نسيت كلمة المرور؟', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.7), fontSize: 13)),
//                             ),
//                           ),
//                           const SizedBox(height: 16),
//                           Container(
//                             height: 56,
//                             decoration: BoxDecoration(
//                               borderRadius: BorderRadius.circular(16),
//                               gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
//                               boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.2), blurRadius: 10, offset: const Offset(0, 4))],
//                             ),
//                             child: ElevatedButton(
//                               style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
//                               onPressed: authState.isLoading ? null : () {
//                                 if (_formKey.currentState!.validate()) {
//                                   ref.read(authStateProvider.notifier).login(_emailController.text, _passwordController.text);
//                                 }
//                               },
//                               child: authState.isLoading
//                                   ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
//                                   : const Text('تسجيل الدخول', style: TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
//                             ),
//                           ),
//                         ],
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 24),
//                   TextButton(
//                     onPressed: () {
//                       Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterScreen()));
//                     },
//                     child: RichText(
//                       text: TextSpan(
//                         text: 'لا تملك حساباً؟ ',
//                         style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.6), fontSize: 14),
//                         children: [TextSpan(text: 'سجل الآن', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary, fontWeight: FontWeight.bold, fontSize: 14))],
//                       ),
//                     ),
//                   ),
//                 ],
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }
// }

// // ========== شاشة نسيت كلمة المرور ==========
// class ForgotPasswordScreen extends StatefulWidget {
//   const ForgotPasswordScreen({super.key});

//   @override
//   State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
// }

// class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
//   final _emailController = TextEditingController();
//   bool _isLoading = false;

//   Future<void> _sendCode() async {
//     final email = _emailController.text.trim();
//     if (email.isEmpty) return;
//     setState(() => _isLoading = true);
//     try {
//       final dio = Dio();
//       await dio.post('${AppConstants.apiBaseUrl}/auth/forgot-password', data: {'email': email});
//       Navigator.of(context).push(
//         MaterialPageRoute(builder: (_) => EnterCodeScreen(email: email)),
//       );
//     } catch (e) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('حدث خطأ، تأكد من البريد الإلكتروني'), backgroundColor: Colors.red),
//       );
//     } finally {
//       setState(() => _isLoading = false);
//     }
//   }

//   @override
//   Widget build(BuildContext context) {
//     final theme = Theme.of(context);
//     return Scaffold(
//       appBar: AppBar(title: Text('نسيت كلمة المرور', style: GoogleFonts.cairo())),
//       body: Padding(
//         padding: const EdgeInsets.all(24),
//         child: Column(
//           crossAxisAlignment: CrossAxisAlignment.stretch,
//           children: [
//             const SizedBox(height: 20),
//             Text('أدخل بريدك الإلكتروني وسنرسل لك كود لاستعادة كلمة المرور', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
//             const SizedBox(height: 32),
//             TextFormField(
//               controller: _emailController,
//               keyboardType: TextInputType.emailAddress,
//               decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
//             ),
//             const SizedBox(height: 24),
//             Container(
//               height: 56,
//               decoration: BoxDecoration(
//                 borderRadius: BorderRadius.circular(16),
//                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
//               ),
//               child: ElevatedButton(
//                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
//                 onPressed: _isLoading ? null : _sendCode,
//                 child: _isLoading
//                     ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
//                     : Text('إرسال الكود', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }

// // ========== شاشة إدخال الكود ==========
// class EnterCodeScreen extends StatefulWidget {
//   final String email;
//   const EnterCodeScreen({super.key, required this.email});

//   @override
//   State<EnterCodeScreen> createState() => _EnterCodeScreenState();
// }

// class _EnterCodeScreenState extends State<EnterCodeScreen> {
//   final _codeController = TextEditingController();
//   bool _isLoading = false;

//   void _verifyCode() {
//     final code = _codeController.text.trim();
//     if (code.length != 6) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('الكود يجب أن يكون 6 أرقام'), backgroundColor: Colors.red),
//       );
//       return;
//     }
//     Navigator.of(context).push(
//       MaterialPageRoute(builder: (_) => ResetPasswordScreen(code: code)),
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     final theme = Theme.of(context);
//     return Scaffold(
//       appBar: AppBar(title: Text('أدخل الكود', style: GoogleFonts.cairo())),
//       body: Padding(
//         padding: const EdgeInsets.all(24),
//         child: Column(
//           crossAxisAlignment: CrossAxisAlignment.stretch,
//           children: [
//             const SizedBox(height: 20),
//             Icon(Icons.mark_email_read_outlined, size: 80, color: theme.colorScheme.onPrimary),
//             const SizedBox(height: 16),
//             Text('تم إرسال كود إلى بريدك الإلكتروني', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
//             Text(widget.email, style: GoogleFonts.cairo(fontSize: 14, fontWeight: FontWeight.bold, color: theme.colorScheme.onPrimary), textAlign: TextAlign.center),
//             const SizedBox(height: 32),
//             TextFormField(
//               controller: _codeController,
//               keyboardType: TextInputType.number,
//               maxLength: 6,
//               textAlign: TextAlign.center,
//               style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold, letterSpacing: 8),
//               decoration: InputDecoration(
//                 labelText: 'الكود المكون من 6 أرقام',
//                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
//               ),
//             ),
//             const SizedBox(height: 24),
//             Container(
//               height: 56,
//               decoration: BoxDecoration(
//                 borderRadius: BorderRadius.circular(16),
//                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
//               ),
//               child: ElevatedButton(
//                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
//                 onPressed: _isLoading ? null : _verifyCode,
//                 child: Text('تأكيد', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }

// // ========== شاشة كلمة المرور الجديدة ==========
// class ResetPasswordScreen extends StatefulWidget {
//   final String code;
//   const ResetPasswordScreen({super.key, required this.code});

//   @override
//   State<ResetPasswordScreen> createState() => _ResetPasswordScreenState();
// }

// class _ResetPasswordScreenState extends State<ResetPasswordScreen> {
//   final _passwordController = TextEditingController();
//   final _confirmController = TextEditingController();
//   bool _isLoading = false;

//   String? _validatePassword(String? value) {
//     if (value == null || value.isEmpty) return 'الرجاء إدخال كلمة المرور';
//     if (value.length < 8) return 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
//     if (!value.contains(RegExp(r'[A-Z]'))) return 'يجب أن تحتوي على حرف كبير';
//     if (!value.contains(RegExp(r'[0-9]'))) return 'يجب أن تحتوي على رقم';
//     if (!value.contains(RegExp(r'[!@#\$%^&*]'))) return 'يجب أن تحتوي على رمز مثل !@#\$';
//     return null;
//   }

//   Future<void> _resetPassword() async {
//     final passwordError = _validatePassword(_passwordController.text);
//     if (passwordError != null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(content: Text(passwordError), backgroundColor: Colors.red),
//       );
//       return;
//     }
//     if (_passwordController.text != _confirmController.text) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('كلمتا المرور غير متطابقتين'), backgroundColor: Colors.red),
//       );
//       return;
//     }
//     setState(() => _isLoading = true);
//     try {
//       final dio = Dio();
//       await dio.post('${AppConstants.apiBaseUrl}/auth/reset-password', data: {
//         'code': widget.code,
//         'newPassword': _passwordController.text,
//       });
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('تم تغيير كلمة المرور بنجاح!'), backgroundColor: Colors.green),
//       );
//       Navigator.of(context).pushAndRemoveUntil(
//         MaterialPageRoute(builder: (_) => const LoginScreen()),
//         (route) => false,
//       );
//     } catch (e) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('الكود غير صالح أو منتهي الصلاحية'), backgroundColor: Colors.red),
//       );
//     } finally {
//       setState(() => _isLoading = false);
//     }
//   }

//   @override
//   Widget build(BuildContext context) {
//     final theme = Theme.of(context);
//     return Scaffold(
//       appBar: AppBar(title: Text('كلمة المرور الجديدة', style: GoogleFonts.cairo())),
//       body: Padding(
//         padding: const EdgeInsets.all(24),
//         child: Column(
//           crossAxisAlignment: CrossAxisAlignment.stretch,
//           children: [
//             const SizedBox(height: 20),
//             TextFormField(
//               controller: _passwordController,
//               obscureText: true,
//               decoration: InputDecoration(
//                 labelText: 'كلمة المرور الجديدة',
//                 prefixIcon: const Icon(Icons.lock_outline),
//                 helperText: '8 أحرف، حرف كبير، رقم، ورمز (!@#\$)',
//                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
//               ),
//             ),
//             const SizedBox(height: 16),
//             TextFormField(
//               controller: _confirmController,
//               obscureText: true,
//               decoration: InputDecoration(
//                 labelText: 'تأكيد كلمة المرور',
//                 prefixIcon: const Icon(Icons.lock_outline),
//                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
//               ),
//             ),
//             const SizedBox(height: 24),
//             Container(
//               height: 56,
//               decoration: BoxDecoration(
//                 borderRadius: BorderRadius.circular(16),
//                 gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
//               ),
//               child: ElevatedButton(
//                 style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
//                 onPressed: _isLoading ? null : _resetPassword,
//                 child: _isLoading
//                     ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
//                     : Text('تغيير كلمة المرور', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:dio/dio.dart';
import '../providers/auth_provider.dart';
import 'register_screen.dart';
import 'main_screen.dart';
import '../../core/constants.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authStateProvider);
    final theme = Theme.of(context);

    ref.listen(authStateProvider, (previous, next) {
      next.whenOrNull(
        data: (user) {
          if (user != null) {
            Navigator.of(context).pushReplacement(
              MaterialPageRoute(builder: (_) => const MainScreen()),
            );
          }
        },
        error: (err, stack) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('خطأ: ${err.toString()}', style: const TextStyle(color: Colors.white)),
              backgroundColor: Colors.red,
            ),
          );
        },
      );
    });

    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(
            child: Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    theme.colorScheme.primary.withOpacity(0.35),
                    theme.scaffoldBackgroundColor,
                  ],
                ),
              ),
            ),
          ),
          Positioned(top: -50, right: -50, child: Container(width: 200, height: 200, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.secondary.withOpacity(0.15)))),
          Positioned(bottom: -80, left: -80, child: Container(width: 250, height: 250, decoration: BoxDecoration(shape: BoxShape.circle, color: theme.colorScheme.primary.withOpacity(0.2)))),
          Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 40.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                      boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.1), blurRadius: 25, spreadRadius: 3, offset: const Offset(0, 4))],
                    ),
                    child: Image.asset('assets/logo.png', height: 125, width: 125, fit: BoxFit.contain),
                  ),
                  const SizedBox(height: 24),
                  Text('أوتي كير', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 34, fontWeight: FontWeight.w900, color: theme.colorScheme.onPrimary, letterSpacing: 1.0)),
                  const SizedBox(height: 4),
                  Text('رفيقك في رحلة التقييم والتأهيل', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 16, fontWeight: FontWeight.w500, color: theme.colorScheme.onPrimary.withOpacity(0.65))),
                  const SizedBox(height: 36),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 30),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(28),
                      border: Border.all(color: theme.colorScheme.primary.withOpacity(0.2)),
                      boxShadow: [BoxShadow(color: theme.primaryColor.withOpacity(0.08), blurRadius: 30, offset: const Offset(0, 10))],
                    ),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
                            validator: (value) => value!.isEmpty ? 'الرجاء إدخال البريد الإلكتروني' : null,
                          ),
                          const SizedBox(height: 20),
                          TextFormField(
                            controller: _passwordController,
                            decoration: const InputDecoration(labelText: 'كلمة المرور', prefixIcon: Icon(Icons.lock_outline)),
                            obscureText: true,
                            validator: (value) => value!.isEmpty ? 'الرجاء إدخال كلمة المرور' : null,
                          ),
                          const SizedBox(height: 8),
                          Align(
                            alignment: Alignment.centerLeft,
                            child: TextButton(
                              onPressed: () {
                                Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ForgotPasswordScreen()));
                              },
                              child: Text('نسيت كلمة المرور؟', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.7), fontSize: 13)),
                            ),
                          ),
                          const SizedBox(height: 16),
                          Container(
                            height: 56,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(16),
                              gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
                              boxShadow: [BoxShadow(color: theme.colorScheme.onPrimary.withOpacity(0.2), blurRadius: 10, offset: const Offset(0, 4))],
                            ),
                            child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                              onPressed: authState.isLoading ? null : () {
                                if (_formKey.currentState!.validate()) {
                                  ref.read(authStateProvider.notifier).login(_emailController.text, _passwordController.text);
                                }
                              },
                              child: authState.isLoading
                                  ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
                                  : const Text('تسجيل الدخول', style: TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
                            ),
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(child: Divider(color: theme.colorScheme.primary.withOpacity(0.3))),
                              Padding(
                                padding: const EdgeInsets.symmetric(horizontal: 12),
                                child: Text('أو', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.5))),
                              ),
                              Expanded(child: Divider(color: theme.colorScheme.primary.withOpacity(0.3))),
                            ],
                          ),
                          const SizedBox(height: 16),
                          OutlinedButton.icon(
                            onPressed: authState.isLoading ? null : () {
                              ref.read(authStateProvider.notifier).loginWithGoogle();
                            },
                            icon: Image.network(
                              'https://www.google.com/favicon.ico',
                              height: 20,
                              width: 20,
                              errorBuilder: (_, __, ___) => const Icon(Icons.g_mobiledata, size: 24),
                            ),
                            label: Text('تسجيل الدخول بـ Google', style: GoogleFonts.cairo(fontSize: 15, color: theme.colorScheme.onPrimary)),
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 14),
                              side: BorderSide(color: theme.colorScheme.primary.withOpacity(0.4)),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  TextButton(
                    onPressed: () {
                      Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterScreen()));
                    },
                    child: RichText(
                      text: TextSpan(
                        text: 'لا تملك حساباً؟ ',
                        style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.6), fontSize: 14),
                        children: [TextSpan(text: 'سجل الآن', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary, fontWeight: FontWeight.bold, fontSize: 14))],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ========== شاشة نسيت كلمة المرور ==========
class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _emailController = TextEditingController();
  bool _isLoading = false;

  Future<void> _sendCode() async {
    final email = _emailController.text.trim();
    if (email.isEmpty) return;
    setState(() => _isLoading = true);
    try {
      final dio = Dio();
      await dio.post('${AppConstants.apiBaseUrl}/auth/forgot-password', data: {'email': email});
      Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => EnterCodeScreen(email: email)),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('حدث خطأ، تأكد من البريد الإلكتروني'), backgroundColor: Colors.red),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text('نسيت كلمة المرور', style: GoogleFonts.cairo())),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 20),
            Text('أدخل بريدك الإلكتروني وسنرسل لك كود لاستعادة كلمة المرور', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
            const SizedBox(height: 32),
            TextFormField(
              controller: _emailController,
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
            ),
            const SizedBox(height: 24),
            Container(
              height: 56,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
              ),
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                onPressed: _isLoading ? null : _sendCode,
                child: _isLoading
                    ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
                    : Text('إرسال الكود', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ========== شاشة إدخال الكود ==========
class EnterCodeScreen extends StatefulWidget {
  final String email;
  const EnterCodeScreen({super.key, required this.email});

  @override
  State<EnterCodeScreen> createState() => _EnterCodeScreenState();
}

class _EnterCodeScreenState extends State<EnterCodeScreen> {
  final _codeController = TextEditingController();
  bool _isLoading = false;

  void _verifyCode() {
    final code = _codeController.text.trim();
    if (code.length != 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('الكود يجب أن يكون 6 أرقام'), backgroundColor: Colors.red),
      );
      return;
    }
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => ResetPasswordScreen(code: code)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text('أدخل الكود', style: GoogleFonts.cairo())),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 20),
            Icon(Icons.mark_email_read_outlined, size: 80, color: theme.colorScheme.onPrimary),
            const SizedBox(height: 16),
            Text('تم إرسال كود إلى بريدك الإلكتروني', style: GoogleFonts.cairo(fontSize: 16), textAlign: TextAlign.center),
            Text(widget.email, style: GoogleFonts.cairo(fontSize: 14, fontWeight: FontWeight.bold, color: theme.colorScheme.onPrimary), textAlign: TextAlign.center),
            const SizedBox(height: 32),
            TextFormField(
              controller: _codeController,
              keyboardType: TextInputType.number,
              maxLength: 6,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold, letterSpacing: 8),
              decoration: InputDecoration(
                labelText: 'الكود المكون من 6 أرقام',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
              ),
            ),
            const SizedBox(height: 24),
            Container(
              height: 56,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
              ),
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                onPressed: _isLoading ? null : _verifyCode,
                child: Text('تأكيد', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ========== شاشة كلمة المرور الجديدة ==========
class ResetPasswordScreen extends StatefulWidget {
  final String code;
  const ResetPasswordScreen({super.key, required this.code});

  @override
  State<ResetPasswordScreen> createState() => _ResetPasswordScreenState();
}

class _ResetPasswordScreenState extends State<ResetPasswordScreen> {
  final _passwordController = TextEditingController();
  final _confirmController = TextEditingController();
  bool _isLoading = false;

  String? _validatePassword(String? value) {
    if (value == null || value.isEmpty) return 'الرجاء إدخال كلمة المرور';
    if (value.length < 8) return 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    if (!value.contains(RegExp(r'[A-Z]'))) return 'يجب أن تحتوي على حرف كبير';
    if (!value.contains(RegExp(r'[0-9]'))) return 'يجب أن تحتوي على رقم';
    if (!value.contains(RegExp(r'[!@#\$%^&*]'))) return 'يجب أن تحتوي على رمز مثل !@#\$';
    return null;
  }

  Future<void> _resetPassword() async {
    final passwordError = _validatePassword(_passwordController.text);
    if (passwordError != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(passwordError), backgroundColor: Colors.red),
      );
      return;
    }
    if (_passwordController.text != _confirmController.text) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('كلمتا المرور غير متطابقتين'), backgroundColor: Colors.red),
      );
      return;
    }
    setState(() => _isLoading = true);
    try {
      final dio = Dio();
      await dio.post('${AppConstants.apiBaseUrl}/auth/reset-password', data: {
        'code': widget.code,
        'newPassword': _passwordController.text,
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('تم تغيير كلمة المرور بنجاح!'), backgroundColor: Colors.green),
      );
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const LoginScreen()),
        (route) => false,
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('الكود غير صالح أو منتهي الصلاحية'), backgroundColor: Colors.red),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text('كلمة المرور الجديدة', style: GoogleFonts.cairo())),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 20),
            TextFormField(
              controller: _passwordController,
              obscureText: true,
              decoration: InputDecoration(
                labelText: 'كلمة المرور الجديدة',
                prefixIcon: const Icon(Icons.lock_outline),
                helperText: '8 أحرف، حرف كبير، رقم، ورمز (!@#\$)',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
              ),
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _confirmController,
              obscureText: true,
              decoration: InputDecoration(
                labelText: 'تأكيد كلمة المرور',
                prefixIcon: const Icon(Icons.lock_outline),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
              ),
            ),
            const SizedBox(height: 24),
            Container(
              height: 56,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: LinearGradient(colors: [theme.colorScheme.onPrimary, theme.colorScheme.secondary]),
              ),
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: Colors.transparent, shadowColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                onPressed: _isLoading ? null : _resetPassword,
                child: _isLoading
                    ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
                    : Text('تغيير كلمة المرور', style: GoogleFonts.cairo(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}