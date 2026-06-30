import { TextInput, PasswordInput, Button, Paper, Text, Container, Anchor, Select, Center, ThemeIcon } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';
import * as AuthService from '../services/authService';
import { useState } from 'react';
import { IconHeartRateMonitor } from '@tabler/icons-react';

export function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            name: '',
            email: '',
            password: '',
            role: 'PARENT',
        },
        validate: {
            name: (value) => (value.length < 2 ? 'الاسم يجب أن يكون حرفين على الأقل' : null),
            email: (value) => (/^\S+@\S+$/.test(value) ? null : 'البريد الإلكتروني غير صحيح'),
            password: (value) => (value.length < 6 ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : null),
        },
    });

    const handleSubmit = async (values: typeof form.values) => {
        setLoading(true);
        try {
            await AuthService.register(values);
            notifications.show({
                title: 'تم التسجيل بنجاح',
                message: 'تم إنشاء الحساب بنجاح',
                color: 'green',
            });
            navigate('/');
        } catch (error: any) {
            notifications.show({
                title: 'خطأ في التسجيل',
                message: error.response?.data?.message || 'حدث خطأ أثناء التسجيل',
                color: 'red',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container size={420} my={40}>
            <Center mb="lg">
                <ThemeIcon size={60} radius="xl" variant="gradient" gradient={{ from: 'teal', to: 'lime', deg: 45 }}>
                    <IconHeartRateMonitor size={34} />
                </ThemeIcon>
            </Center>

            <Text
                component="h1"
                fw={900}
                size="xl"
                ta="center"
                variant="gradient"
                gradient={{ from: 'teal', to: 'lime', deg: 45 }}
            >
                أوتيكير - تسجيل حساب جديد
            </Text>
            <Text c="dimmed" size="sm" ta="center" mt={5}>
                أنشئ حسابك للبدء
            </Text>

            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                <form onSubmit={form.onSubmit(handleSubmit)}>
                    <TextInput label="الاسم" placeholder="اسمك الكامل" required {...form.getInputProps('name')} />
                    <TextInput label="البريد الإلكتروني" placeholder="example@auticare.com" required mt="md" {...form.getInputProps('email')} />
                    <PasswordInput label="كلمة المرور" placeholder="كلمة المرور" required mt="md" {...form.getInputProps('password')} />

                    <Select
                        label="نوع الحساب"
                        placeholder="اختر نوع الحساب"
                        data={[
                            { value: 'PARENT', label: 'ولي أمر' },
                            { value: 'SUPERVISOR', label: 'مشرف' },
                            { value: 'ADMIN', label: 'مسؤول' },
                        ]}
                        mt="md"
                        {...form.getInputProps('role')}
                    />

                    <Button fullWidth mt="xl" type="submit" loading={loading} variant="gradient" gradient={{ from: 'teal', to: 'lime', deg: 45 }}>
                        تسجيل
                    </Button>
                </form>

                <Text ta="center" mt="md">
                    لديك حساب بالفعل؟{' '}
                    <Anchor component="button" type="button" onClick={() => navigate('/login')}>
                        تسجيل الدخول
                    </Anchor>
                </Text>
            </Paper>
        </Container>
    );
}
