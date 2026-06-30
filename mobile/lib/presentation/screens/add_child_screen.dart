import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/child_provider.dart';

class AddChildScreen extends ConsumerStatefulWidget {
  const AddChildScreen({super.key});

  @override
  ConsumerState<AddChildScreen> createState() => _AddChildScreenState();
}

class _AddChildScreenState extends ConsumerState<AddChildScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  DateTime _dob = DateTime.now();
  String _gender = 'MALE';
  String _type = 'VERBAL';
  bool _isLoading = false;

  void _submit() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isLoading = true);
      try {
        await ref
            .read(childProvider.notifier)
            .addChild(
              name: _nameController.text,
              gender: _gender,
              dob: _dob,
              type: _type,
            );
        if (mounted) {
          Navigator.pop(context);
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Failed to add child: $e'),
              backgroundColor: Colors.red,
            ),
          );
        }
      } finally {
        if (mounted) setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('إضافة طفل جديد')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                controller: _nameController,
                decoration: const InputDecoration(labelText: 'الاسم'),
                validator: (val) => val!.isEmpty ? 'مطلوب' : null,
              ),
              const SizedBox(height: 16),

              const Text(
                'تاريخ الميلاد',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              InkWell(
                onTap: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _dob,
                    firstDate: DateTime(2000),
                    lastDate: DateTime.now(),
                  );
                  if (picked != null) setState(() => _dob = picked);
                },
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.shade400),
                    borderRadius: BorderRadius.circular(16),
                    color: Colors.grey[100],
                  ),
                  child: Text(
                    "${_dob.toLocal()}".split(' ')[0],
                    style: const TextStyle(fontSize: 16),
                  ),
                ),
              ),

              const SizedBox(height: 24),
              const Text(
                'الجنس',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              Row(
                children: [
                  Expanded(
                    child: RadioListTile(
                      title: const Text('ذكر'),
                      value: 'MALE',
                      groupValue: _gender,
                      onChanged: (val) =>
                          setState(() => _gender = val.toString()),
                    ),
                  ),
                  Expanded(
                    child: RadioListTile(
                      title: const Text('أنثى'),
                      value: 'FEMALE',
                      groupValue: _gender,
                      onChanged: (val) =>
                          setState(() => _gender = val.toString()),
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 16),
              const Text(
                'نوع الطفل (لأغراض التقييم)',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              RadioListTile(
                title: const Text('ناطق (Verbal)'),
                subtitle: const Text('يستطيع التحدث واستخدام الجمل'),
                value: 'VERBAL',
                groupValue: _type,
                onChanged: (val) => setState(() => _type = val.toString()),
              ),
              RadioListTile(
                title: const Text('غير ناطق (Non-Verbal)'),
                subtitle: const Text('لا يتحدث أو يستخدم كلمات مفردة فقط'),
                value: 'NON_VERBAL',
                groupValue: _type,
                onChanged: (val) => setState(() => _type = val.toString()),
              ),

              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: _isLoading ? null : _submit,
                child: _isLoading
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text('حفظ'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
