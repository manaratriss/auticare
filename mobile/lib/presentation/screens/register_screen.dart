// import 'package:flutter/material.dart';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:google_fonts/google_fonts.dart';
// import '../providers/auth_provider.dart';
// import 'main_screen.dart';

// class RegisterScreen extends ConsumerStatefulWidget {
//   const RegisterScreen({super.key});

//   @override
//   ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
// }

// class _RegisterScreenState extends ConsumerState<RegisterScreen> {
//   final _nameController = TextEditingController();
//   final _emailController = TextEditingController();
//   final _passwordController = TextEditingController();
//   final _formKey = GlobalKey<FormState>();
//   String _selectedRole = 'PARENT';

//   @override
//   Widget build(BuildContext context) {
//     final authState = ref.watch(authStateProvider);
//     final theme = Theme.of(context);

//     ref.listen(authStateProvider, (previous, next) {
//       next.whenOrNull(
//         data: (user) {
//           if (user != null) {
//             Navigator.of(context).pushAndRemoveUntil(
//               MaterialPageRoute(builder: (_) => const MainScreen()),
//               (route) => false,
//             );
//           }
//         },
//         error: (err, stack) {
//           ScaffoldMessenger.of(context).showSnackBar(
//             SnackBar(
//               content: Text(
//                 'خطأ: ${err.toString()}',
//                 style: const TextStyle(color: Colors.white),
//               ),
//               backgroundColor: Colors.red,
//             ),
//           );
//         },
//       );
//     });

//     return Scaffold(
//       extendBodyBehindAppBar: true,
//       appBar: AppBar(
//         backgroundColor: Colors.transparent,
//         elevation: 0,
//         leading: IconButton(
//           icon: Icon(
//             Icons.arrow_back_ios_new_rounded,
//             color: theme.colorScheme.onPrimary,
//           ),
//           onPressed: () => Navigator.of(context).pop(),
//         ),
//       ),
//       body: Stack(
//         children: [
//           // Background Gradient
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

//           // Floating background bubbles for premium depth
//           Positioned(
//             top: -50,
//             right: -50,
//             child: Container(
//               width: 200,
//               height: 200,
//               decoration: BoxDecoration(
//                 shape: BoxShape.circle,
//                 color: theme.colorScheme.secondary.withOpacity(0.15),
//               ),
//             ),
//           ),
//           Positioned(
//             bottom: -80,
//             left: -80,
//             child: Container(
//               width: 250,
//               height: 250,
//               decoration: BoxDecoration(
//                 shape: BoxShape.circle,
//                 color: theme.colorScheme.primary.withOpacity(0.2),
//               ),
//             ),
//           ),

//           // Core content
//           Center(
//             child: SingleChildScrollView(
//               padding: const EdgeInsets.only(
//                 left: 24.0,
//                 right: 24.0,
//                 top: kToolbarHeight + 40.0,
//                 bottom: 24.0,
//               ),
//               child: Column(
//                 mainAxisAlignment: MainAxisAlignment.center,
//                 children: [
//                   Text(
//                     'إنشاء حساب جديد',
//                     textAlign: TextAlign.center,
//                     style: GoogleFonts.cairo(
//                       fontSize: 32,
//                       fontWeight: FontWeight.w900,
//                       color: theme.colorScheme.onPrimary,
//                     ),
//                   ),
//                   const SizedBox(height: 4),
//                   Text(
//                     'انضم إلينا وابدأ رحلة الدعم والتأهيل',
//                     textAlign: TextAlign.center,
//                     style: GoogleFonts.cairo(
//                       fontSize: 16,
//                       fontWeight: FontWeight.w500,
//                       color: theme.colorScheme.onPrimary.withOpacity(0.65),
//                     ),
//                   ),
//                   const SizedBox(height: 36),

//                   // Registration Form Card
//                   Container(
//                     padding: const EdgeInsets.symmetric(
//                       horizontal: 20,
//                       vertical: 30,
//                     ),
//                     decoration: BoxDecoration(
//                       color: Colors.white,
//                       borderRadius: BorderRadius.circular(28),
//                       border: Border.all(
//                         color: theme.colorScheme.primary.withOpacity(0.2),
//                       ),
//                       boxShadow: [
//                         BoxShadow(
//                           color: theme.primaryColor.withOpacity(0.08),
//                           blurRadius: 30,
//                           offset: const Offset(0, 10),
//                         ),
//                       ],
//                     ),
//                     child: Form(
//                       key: _formKey,
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.stretch,
//                         children: [
//                           TextFormField(
//                             controller: _nameController,
//                             decoration: const InputDecoration(
//                               labelText: 'الاسم الكامل',
//                               prefixIcon: Icon(Icons.person_outline),
//                             ),
//                             validator: (value) => value!.isEmpty
//                                 ? 'الرجاء إدخال الاسم الكامل'
//                                 : null,
//                           ),
//                           const SizedBox(height: 20),
//                           TextFormField(
//                             controller: _emailController,
//                             keyboardType: TextInputType.emailAddress,
//                             decoration: const InputDecoration(
//                               labelText: 'البريد الإلكتروني',
//                               prefixIcon: Icon(Icons.email_outlined),
//                             ),
//                             validator: (value) => value!.isEmpty
//                                 ? 'الرجاء إدخال البريد الإلكتروني'
//                                 : null,
//                           ),
//                           const SizedBox(height: 20),
//                           TextFormField(
//                             controller: _passwordController,
//                             decoration: const InputDecoration(
//                               labelText: 'كلمة المرور',
//                               prefixIcon: Icon(Icons.lock_outline),
//                             ),
//                             obscureText: true,
//                             validator: (value) => value!.length < 6
//                                 ? 'يجب أن تكون كلمة المرور 6 أحرف على الأقل'
//                                 : null,
//                           ),
//                           const SizedBox(height: 20),
//                           DropdownButtonFormField<String>(
//                             value: _selectedRole,
//                             decoration: const InputDecoration(
//                               labelText: 'نوع الحساب',
//                               prefixIcon: Icon(Icons.account_circle_outlined),
//                             ),
//                             items: [
//                               DropdownMenuItem(
//                                 value: 'PARENT',
//                                 child: Text(
//                                   'ولي أمر',
//                                   style: GoogleFonts.cairo(),
//                                 ),
//                               ),
//                               DropdownMenuItem(
//                                 value: 'SUPERVISOR',
//                                 child: Text('مشرف', style: GoogleFonts.cairo()),
//                               ),
//                             ],
//                             onChanged: (value) {
//                               setState(() {
//                                 _selectedRole = value!;
//                               });
//                             },
//                           ),
//                           const SizedBox(height: 28),

//                           // Modern Gradient Button
//                           Container(
//                             height: 56,
//                             decoration: BoxDecoration(
//                               borderRadius: BorderRadius.circular(16),
//                               gradient: LinearGradient(
//                                 colors: [
//                                   theme.colorScheme.onPrimary,
//                                   theme.colorScheme.secondary,
//                                 ],
//                               ),
//                               boxShadow: [
//                                 BoxShadow(
//                                   color: theme.colorScheme.onPrimary
//                                       .withOpacity(0.2),
//                                   blurRadius: 10,
//                                   offset: const Offset(0, 4),
//                                 ),
//                               ],
//                             ),
//                             child: ElevatedButton(
//                               style: ElevatedButton.styleFrom(
//                                 backgroundColor: Colors.transparent,
//                                 shadowColor: Colors.transparent,
//                                 shape: RoundedRectangleBorder(
//                                   borderRadius: BorderRadius.circular(16),
//                                 ),
//                               ),
//                               onPressed: authState.isLoading
//                                   ? null
//                                   : () {
//                                       if (_formKey.currentState!.validate()) {
//                                         ref
//                                             .read(authStateProvider.notifier)
//                                             .register(
//                                               _nameController.text,
//                                               _emailController.text,
//                                               _passwordController.text,
//                                               _selectedRole,
//                                             );
//                                       }
//                                     },
//                               child: authState.isLoading
//                                   ? const SizedBox(
//                                       width: 24,
//                                       height: 24,
//                                       child: CircularProgressIndicator(
//                                         color: Colors.white,
//                                         strokeWidth: 2.5,
//                                       ),
//                                     )
//                                   : const Text(
//                                       'تسجيل الحساب',
//                                       style: TextStyle(
//                                         fontSize: 18,
//                                         color: Colors.white,
//                                         fontWeight: FontWeight.bold,
//                                       ),
//                                     ),
//                             ),
//                           ),
//                         ],
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 24),

//                   // Text Link
//                   TextButton(
//                     onPressed: () {
//                       Navigator.of(context).pop();
//                     },
//                     child: RichText(
//                       text: TextSpan(
//                         text: 'لديك حساب بالفعل؟ ',
//                         style: GoogleFonts.cairo(
//                           color: theme.colorScheme.onPrimary.withOpacity(0.6),
//                           fontSize: 14,
//                         ),
//                         children: [
//                           TextSpan(
//                             text: 'تسجيل الدخول',
//                             style: GoogleFonts.cairo(
//                               color: theme.colorScheme.onPrimary,
//                               fontWeight: FontWeight.bold,
//                               fontSize: 14,
//                             ),
//                           ),
//                         ],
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
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../providers/auth_provider.dart';
import 'main_screen.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  String _selectedRole = 'PARENT';

  String? _validatePassword(String? value) {
    if (value == null || value.isEmpty) return 'الرجاء إدخال كلمة المرور';
    if (value.length < 8) return 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    if (!value.contains(RegExp(r'[A-Z]'))) return 'يجب أن تحتوي على حرف كبير';
    if (!value.contains(RegExp(r'[0-9]'))) return 'يجب أن تحتوي على رقم';
    if (!value.contains(RegExp(r'[!@#\$%^&*]'))) return 'يجب أن تحتوي على رمز مثل !@#\$';
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authStateProvider);
    final theme = Theme.of(context);

    ref.listen(authStateProvider, (previous, next) {
      next.whenOrNull(
        data: (user) {
          if (user != null) {
            Navigator.of(context).pushAndRemoveUntil(
              MaterialPageRoute(builder: (_) => const MainScreen()),
              (route) => false,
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
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded, color: theme.colorScheme.onPrimary),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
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
              padding: const EdgeInsets.only(left: 24.0, right: 24.0, top: kToolbarHeight + 40.0, bottom: 24.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('إنشاء حساب جديد', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 32, fontWeight: FontWeight.w900, color: theme.colorScheme.onPrimary)),
                  const SizedBox(height: 4),
                  Text('انضم إلينا وابدأ رحلة الدعم والتأهيل', textAlign: TextAlign.center, style: GoogleFonts.cairo(fontSize: 16, fontWeight: FontWeight.w500, color: theme.colorScheme.onPrimary.withOpacity(0.65))),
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
                            controller: _nameController,
                            decoration: const InputDecoration(labelText: 'الاسم الكامل', prefixIcon: Icon(Icons.person_outline)),
                            validator: (value) => value!.isEmpty ? 'الرجاء إدخال الاسم الكامل' : null,
                          ),
                          const SizedBox(height: 20),
                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(labelText: 'البريد الإلكتروني', prefixIcon: Icon(Icons.email_outlined)),
                            validator: (value) => value!.isEmpty ? 'الرجاء إدخال البريد الإلكتروني' : null,
                          ),
                          const SizedBox(height: 20),
                          TextFormField(
                            controller: _passwordController,
                            decoration: const InputDecoration(
                              labelText: 'كلمة المرور',
                              prefixIcon: Icon(Icons.lock_outline),
                              helperText: '8 أحرف على الأقل، حرف كبير، رقم، ورمز (!@#\$)',
                              helperMaxLines: 2,
                            ),
                            obscureText: true,
                            validator: _validatePassword,
                          ),
                          const SizedBox(height: 20),
                          DropdownButtonFormField<String>(
                            value: _selectedRole,
                            decoration: const InputDecoration(labelText: 'نوع الحساب', prefixIcon: Icon(Icons.account_circle_outlined)),
                            items: [
                              DropdownMenuItem(value: 'PARENT', child: Text('ولي أمر', style: GoogleFonts.cairo())),
                              DropdownMenuItem(value: 'SUPERVISOR', child: Text('مشرف', style: GoogleFonts.cairo())),
                            ],
                            onChanged: (value) => setState(() => _selectedRole = value!),
                          ),
                          const SizedBox(height: 28),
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
                                  ref.read(authStateProvider.notifier).register(
                                    _nameController.text,
                                    _emailController.text,
                                    _passwordController.text,
                                    _selectedRole,
                                  );
                                }
                              },
                              child: authState.isLoading
                                  ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
                                  : const Text('تسجيل الحساب', style: TextStyle(fontSize: 18, color: Colors.white, fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  TextButton(
                    onPressed: () => Navigator.of(context).pop(),
                    child: RichText(
                      text: TextSpan(
                        text: 'لديك حساب بالفعل؟ ',
                        style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary.withOpacity(0.6), fontSize: 14),
                        children: [TextSpan(text: 'تسجيل الدخول', style: GoogleFonts.cairo(color: theme.colorScheme.onPrimary, fontWeight: FontWeight.bold, fontSize: 14))],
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