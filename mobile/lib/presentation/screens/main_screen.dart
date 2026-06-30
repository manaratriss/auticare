// import 'package:flutter/material.dart';
// import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:google_fonts/google_fonts.dart';
// import '../providers/auth_provider.dart';
// import '../providers/child_provider.dart';
// import '../providers/instruction_provider.dart';
// import 'home_screen.dart';
// import 'instructions_screen.dart';
// import 'login_screen.dart';
// import 'add_child_screen.dart';
// import 'games_screen.dart';
// import 'skill_cards_screen.dart';

// class MainScreen extends ConsumerStatefulWidget {
//   const MainScreen({super.key});

//   @override
//   ConsumerState<MainScreen> createState() => _MainScreenState();
// }

// class _MainScreenState extends ConsumerState<MainScreen> {
//   int _currentIndex = 0;

//   @override
//   Widget build(BuildContext context) {
//     final user = ref.read(authStateProvider).value;
//     final theme = Theme.of(context);

//     String title = _currentIndex == 0
//         ? 'أهلاً، ${user?.name ?? "المستخدم"}'
//         : _currentIndex == 1
//         ? 'الإرشادات'
//         : _currentIndex == 2
//         ? 'الألعاب'
//         : 'تنمية مهارات';

//     return Scaffold(
//       appBar: AppBar(
//         title: Row(
//           children: [
//             Container(
//               padding: const EdgeInsets.all(6),
//               decoration: BoxDecoration(
//                 color: Colors.white,
//                 shape: BoxShape.circle,
//                 border: Border.all(
//                   color: theme.colorScheme.primary.withOpacity(0.3),
//                 ),
//               ),
//               child: Image.asset(
//                 'assets/logo.png',
//                 height: 32,
//                 width: 32,
//                 fit: BoxFit.contain,
//               ),
//             ),
//             const SizedBox(width: 10),
//             Text(
//               title,
//               style: GoogleFonts.cairo(
//                 fontWeight: FontWeight.w900,
//                 fontSize: 18,
//                 color: theme.colorScheme.onPrimary,
//               ),
//             ),
//           ],
//         ),
//         actions: [
//           Container(
//             margin: const EdgeInsets.symmetric(horizontal: 4),
//             decoration: BoxDecoration(
//               color: Colors.white,
//               shape: BoxShape.circle,
//               border: Border.all(
//                 color: theme.colorScheme.primary.withOpacity(0.3),
//               ),
//             ),
//             child: IconButton(
//               icon: Icon(
//                 Icons.refresh_rounded,
//                 color: theme.colorScheme.onPrimary,
//                 size: 20,
//               ),
//               onPressed: () {
//                 ref.invalidate(childProvider);
//                 if (_currentIndex == 1) {
//                   ref.invalidate(instructionsProvider);
//                 }
//               },
//             ),
//           ),
//           Container(
//             margin: const EdgeInsets.symmetric(horizontal: 8),
//             decoration: BoxDecoration(
//               color: Colors.white,
//               shape: BoxShape.circle,
//               border: Border.all(
//                 color: theme.colorScheme.primary.withOpacity(0.3),
//               ),
//             ),
//             child: IconButton(
//               icon: Icon(
//                 Icons.logout_rounded,
//                 color: Colors.red[400],
//                 size: 20,
//               ),
//               onPressed: () {
//                 ref.read(authStateProvider.notifier).logout();
//                 Navigator.of(context).pushReplacement(
//                   MaterialPageRoute(builder: (_) => const LoginScreen()),
//                 );
//               },
//             ),
//           ),
//         ],
//       ),
//       floatingActionButton: _currentIndex == 0
//           ? Container(
//               decoration: BoxDecoration(
//                 borderRadius: BorderRadius.circular(20),
//                 gradient: LinearGradient(
//                   colors: [
//                     theme.colorScheme.onPrimary,
//                     theme.colorScheme.secondary,
//                   ],
//                 ),
//                 boxShadow: [
//                   BoxShadow(
//                     color: theme.colorScheme.onPrimary.withOpacity(0.25),
//                     blurRadius: 10,
//                     offset: const Offset(0, 4),
//                   ),
//                 ],
//               ),
//               child: FloatingActionButton.extended(
//                 onPressed: () {
//                   Navigator.of(context).push(
//                     MaterialPageRoute(builder: (_) => const AddChildScreen()),
//                   );
//                 },
//                 backgroundColor: Colors.transparent,
//                 elevation: 0,
//                 hoverElevation: 0,
//                 focusElevation: 0,
//                 highlightElevation: 0,
//                 label: Text(
//                   'إضافة طفل',
//                   style: GoogleFonts.cairo(
//                     fontWeight: FontWeight.bold,
//                     color: Colors.white,
//                   ),
//                 ),
//                 icon: const Icon(Icons.add_rounded, color: Colors.white),
//               ),
//             )
//           : null,
//       body: IndexedStack(
//         index: _currentIndex,
//         children: const [
//           HomeScreenBody(),
//           InstructionsScreen(),
//           GamesScreen(),
//           SkillCardsScreen(),
//         ],
//       ),
//       bottomNavigationBar: Container(
//         margin: const EdgeInsets.fromLTRB(20, 0, 20, 20),
//         decoration: BoxDecoration(
//           color: Colors.white,
//           borderRadius: BorderRadius.circular(24),
//           border: Border.all(
//             color: theme.colorScheme.primary.withOpacity(0.25),
//           ),
//           boxShadow: [
//             BoxShadow(
//               color: theme.primaryColor.withOpacity(0.12),
//               blurRadius: 25,
//               offset: const Offset(0, 10),
//             ),
//           ],
//         ),
//         child: SafeArea(
//           child: Padding(
//             padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
//             child: Row(
//               children: [
//                 _NavItem(
//                   icon: Icons.home_rounded,
//                   label: 'الرئيسية',
//                   isSelected: _currentIndex == 0,
//                   onTap: () => setState(() => _currentIndex = 0),
//                 ),
//                 _NavItem(
//                   icon: Icons.menu_book_rounded,
//                   label: 'الإرشادات',
//                   isSelected: _currentIndex == 1,
//                   onTap: () => setState(() => _currentIndex = 1),
//                 ),
//                 _NavItem(
//                   icon: Icons.videogame_asset_rounded,
//                   label: 'الألعاب',
//                   isSelected: _currentIndex == 2,
//                   onTap: () => setState(() => _currentIndex = 2),
//                 ),
//                 _NavItem(
//                   icon: Icons.auto_stories_rounded,
//                   label: 'تنمية مهارات',
//                   isSelected: _currentIndex == 3,
//                   onTap: () => setState(() => _currentIndex = 3),
//                 ),
//               ],
//             ),
//           ),
//         ),
//       ),
//     );
//   }
// }

// class _NavItem extends StatelessWidget {
//   final IconData icon;
//   final String label;
//   final bool isSelected;
//   final VoidCallback onTap;

//   const _NavItem({
//     required this.icon,
//     required this.label,
//     required this.isSelected,
//     required this.onTap,
//   });

//   @override
//   Widget build(BuildContext context) {
//     final theme = Theme.of(context);
//     final activeColor = theme.colorScheme.onPrimary;
//     final inactiveColor = Colors.grey[400];
//     final bubbleColor = theme.colorScheme.primary.withOpacity(0.25);

//     return Expanded(
//       child: GestureDetector(
//         onTap: onTap,
//         behavior: HitTestBehavior.opaque,
//         child: AnimatedContainer(
//           duration: const Duration(milliseconds: 200),
//           padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
//           decoration: BoxDecoration(
//             color: isSelected ? bubbleColor : Colors.transparent,
//             borderRadius: BorderRadius.circular(16),
//           ),
//           child: Column(
//             mainAxisSize: MainAxisSize.min,
//             children: [
//               Icon(
//                 icon,
//                 color: isSelected ? activeColor : inactiveColor,
//                 size: 24,
//               ),
//               const SizedBox(height: 4),
//               Text(
//                 label,
//                 style: GoogleFonts.cairo(
//                   fontSize: 11,
//                   fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
//                   color: isSelected ? activeColor : inactiveColor,
//                 ),
//               ),
//             ],
//           ),
//         ),
//       ),
//     );
//   }
// }
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../providers/auth_provider.dart';
import '../providers/child_provider.dart';
import '../providers/instruction_provider.dart';
import 'home_screen.dart';
import 'instructions_screen.dart';
import 'login_screen.dart';
import 'add_child_screen.dart';
import 'games_screen.dart';
import 'skill_cards_screen.dart';

class MainScreen extends ConsumerStatefulWidget {
  const MainScreen({super.key});

  @override
  ConsumerState<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends ConsumerState<MainScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final user = ref.read(authStateProvider).value;
    final theme = Theme.of(context);

    String title = _currentIndex == 0
        ? 'أهلاً، ${user?.name ?? "المستخدم"}'
        : _currentIndex == 1
        ? 'الإرشادات'
        : _currentIndex == 2
        ? 'الألعاب'
        : 'تنمية مهارات';

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.white,
                shape: BoxShape.circle,
                border: Border.all(
                  color: theme.colorScheme.primary.withOpacity(0.3),
                ),
              ),
              child: Image.asset(
                'assets/logo.png',
                height: 32,
                width: 32,
                fit: BoxFit.contain,
              ),
            ),
            const SizedBox(width: 10),
            // ✅ تم تغليف النص بـ Expanded لحل مشكلة Overflow
            Expanded(
              child: Text(
                title,
                // ✅ تمت إضافة ellipsis للتعامل مع النص الطويل
                overflow: TextOverflow.ellipsis,
                style: GoogleFonts.cairo(
                  fontWeight: FontWeight.w900,
                  fontSize: 18,
                  color: theme.colorScheme.onPrimary,
                ),
              ),
            ),
          ],
        ),
        actions: [
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 4),
            decoration: BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
              border: Border.all(
                color: theme.colorScheme.primary.withOpacity(0.3),
              ),
            ),
            child: IconButton(
              icon: Icon(
                Icons.refresh_rounded,
                color: theme.colorScheme.onPrimary,
                size: 20,
              ),
              onPressed: () {
                ref.invalidate(childProvider);
                if (_currentIndex == 1) {
                  ref.invalidate(instructionsProvider);
                }
              },
            ),
          ),
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 8),
            decoration: BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
              border: Border.all(
                color: theme.colorScheme.primary.withOpacity(0.3),
              ),
            ),
            child: IconButton(
              icon: Icon(
                Icons.logout_rounded,
                color: Colors.red[400],
                size: 20,
              ),
              onPressed: () {
                ref.read(authStateProvider.notifier).logout();
                Navigator.of(context).pushReplacement(
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                );
              },
            ),
          ),
        ],
      ),
      floatingActionButton: _currentIndex == 0
          ? Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                gradient: LinearGradient(
                  colors: [
                    theme.colorScheme.onPrimary,
                    theme.colorScheme.secondary,
                  ],
                ),
                boxShadow: [
                  BoxShadow(
                    color: theme.colorScheme.onPrimary.withOpacity(0.25),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: FloatingActionButton.extended(
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const AddChildScreen()),
                  );
                },
                backgroundColor: Colors.transparent,
                elevation: 0,
                hoverElevation: 0,
                focusElevation: 0,
                highlightElevation: 0,
                label: Text(
                  'إضافة طفل',
                  style: GoogleFonts.cairo(
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
                icon: const Icon(Icons.add_rounded, color: Colors.white),
              ),
            )
          : null,
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          HomeScreenBody(),
          InstructionsScreen(),
          GamesScreen(),
          SkillCardsScreen(),
        ],
      ),
      bottomNavigationBar: Container(
        margin: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(
            color: theme.colorScheme.primary.withOpacity(0.25),
          ),
          boxShadow: [
            BoxShadow(
              color: theme.primaryColor.withOpacity(0.12),
              blurRadius: 25,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
            child: Row(
              children: [
                _NavItem(
                  icon: Icons.home_rounded,
                  label: 'الرئيسية',
                  isSelected: _currentIndex == 0,
                  onTap: () => setState(() => _currentIndex = 0),
                ),
                _NavItem(
                  icon: Icons.menu_book_rounded,
                  label: 'الإرشادات',
                  isSelected: _currentIndex == 1,
                  onTap: () => setState(() => _currentIndex = 1),
                ),
                _NavItem(
                  icon: Icons.videogame_asset_rounded,
                  label: 'الألعاب',
                  isSelected: _currentIndex == 2,
                  onTap: () => setState(() => _currentIndex = 2),
                ),
                _NavItem(
                  icon: Icons.auto_stories_rounded,
                  label: 'تنمية مهارات',
                  isSelected: _currentIndex == 3,
                  onTap: () => setState(() => _currentIndex = 3),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _NavItem({
    required this.icon,
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final activeColor = theme.colorScheme.onPrimary;
    final inactiveColor = Colors.grey[400];
    final bubbleColor = theme.colorScheme.primary.withOpacity(0.25);

    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        behavior: HitTestBehavior.opaque,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
          decoration: BoxDecoration(
            color: isSelected ? bubbleColor : Colors.transparent,
            borderRadius: BorderRadius.circular(16),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                color: isSelected ? activeColor : inactiveColor,
                size: 24,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: GoogleFonts.cairo(
                  fontSize: 11,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                  color: isSelected ? activeColor : inactiveColor,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}