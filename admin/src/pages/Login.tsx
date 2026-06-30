import { TextInput, PasswordInput, Checkbox, Paper, Text, Container, Group, Button, ThemeIcon, Center, Anchor } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';
import * as AuthService from '../services/authService';
import { useState } from 'react';
import { IconHeartRateMonitor } from '@tabler/icons-react';

export function Login() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const form = useForm({
        initialValues: {
            email: '',
            password: '',
        },
        validate: {
            email: (value) => (/^\S+@\S+$/.test(value) ? null : 'البريد الإلكتروني غير صحيح'),
            password: (value) => (value.length < 6 ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : null),
        },
    });

    const handleSubmit = async (values: typeof form.values) => {
        setLoading(true);
        try {
            await AuthService.login(values.email, values.password);
            notifications.show({
                title: 'مرحبًا بك',
                message: 'تم تسجيل الدخول بنجاح',
                color: 'green',
            });
            navigate('/');
        } catch (error: any) {
            notifications.show({
                title: 'خطأ في الدخول',
                message: error.response?.data?.message || 'بيانات الدخول غير صحيحة',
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
                أوتيكير - لوحة التحكم
            </Text>
            <Text c="dimmed" size="sm" ta="center" mt={5}>
                يرجى تسجيل الدخول للمتابعة
            </Text>

            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                <form onSubmit={form.onSubmit(handleSubmit)}>
                    <TextInput label="البريد الإلكتروني" placeholder="admin@auticare.com" required {...form.getInputProps('email')} />
                    <PasswordInput label="كلمة المرور" placeholder="كلمة المرور" required mt="md" {...form.getInputProps('password')} />

                    <Group justify="space-between" mt="lg">
                        <Checkbox label="تذكرني" />
                        <Anchor component="button" size="sm" type="button" onClick={() => navigate('/register')}>
                            ليس لديك حساب؟ سجل الآن
                        </Anchor>
                    </Group>

                    <Button fullWidth mt="xl" type="submit" loading={loading} variant="gradient" gradient={{ from: 'teal', to: 'lime', deg: 45 }}>
                        دخول
                    </Button>
                </form>
            </Paper>
        </Container>
    );
}
