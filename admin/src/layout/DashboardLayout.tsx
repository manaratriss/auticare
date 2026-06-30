import { AppShell, Burger, Group, Text, NavLink, ThemeIcon, Box, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { IconLogout, IconLayoutDashboard, IconTable, IconUsers, IconMoodKid, IconHeartRateMonitor, IconBook, IconEye, IconDeviceGamepad2, IconCards } from '@tabler/icons-react';
import * as AuthService from '../services/authService';

interface NavbarLinkProps {
    icon: any;
    label: string;
    path?: string;
    onClick?: () => void;
}

function MainLink({ icon: Icon, label, path, onClick }: NavbarLinkProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const active = path ? location.pathname === path || (path !== '/' && location.pathname.startsWith(path)) : false;

    return (
        <NavLink
            label={<Text fw={500} size="sm">{label}</Text>}
            leftSection={<ThemeIcon variant={active ? 'light' : 'transparent'} color={active ? 'teal' : 'gray'}><Icon size="1.2rem" stroke={1.5} /></ThemeIcon>}
            active={active}
            onClick={() => {
                if (path) navigate(path);
                if (onClick) onClick();
            }}
            style={{ borderRadius: '8px', marginBottom: '4px' }}
            variant="light"
            color="teal"
        />
    );
}

export function DashboardLayout() {
    const [opened, { toggle }] = useDisclosure();

    return (
        <AppShell
            header={{ height: 70 }}
            navbar={{
                width: 280,
                breakpoint: 'sm',
                collapsed: { mobile: !opened },
            }}
            padding="md"
            style={{ background: '#f8f9fa' }} // Light gray background for content area
        >
            <AppShell.Header style={{ background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #eee' }}>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                        <Group gap="xs">
                            <ThemeIcon size="lg" radius="md" variant="gradient" gradient={{ from: 'teal', to: 'lime', deg: 45 }}>
                                <IconHeartRateMonitor size={20} />
                            </ThemeIcon>
                            <Text size="xl" fw={900} variant="gradient" gradient={{ from: 'teal', to: 'lime', deg: 45 }}>AutiCare Admin</Text>
                        </Group>
                    </Group>
                    <Group>
                        {/* Add User Profile or other header items here later */}
                    </Group>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md" style={{ background: '#fff', borderLeft: '1px solid #eee' }}>
                <ScrollArea>
                    <Box mb={20}>
                        <Text size="xs" fw={500} c="dimmed" mb="sm">القائمة الرئيسية</Text>
                        <MainLink icon={IconLayoutDashboard} label="لوحة التحكم" path="/" />
                        <MainLink icon={IconTable} label="إدارة التقييم والنتائج" path="/scoring" />
                        <MainLink icon={IconBook} label="الإرشادات" path="/instructions" />
                        <MainLink icon={IconEye} label="نظرة عامة" path="/overview" />
                        <MainLink icon={IconDeviceGamepad2} label="إدارة الألعاب" path="/games" />
                        <MainLink icon={IconCards} label="تنمية المهارات" path="/skill-cards" />
                        <MainLink icon={IconUsers} label="المستخدمين" path="/users" />
                        <MainLink icon={IconMoodKid} label="الأطفال" path="/children" />
                    </Box>

                    <Box pt="md" style={{ borderTop: '1px solid #eee' }}>
                        <Text size="xs" fw={500} c="dimmed" mb="sm">النظام</Text>
                        <MainLink icon={IconLogout} label="تسجيل الخروج" onClick={AuthService.logout} />
                    </Box>
                </ScrollArea>
            </AppShell.Navbar>

            <AppShell.Main>
                <Outlet />
            </AppShell.Main>
        </AppShell>
    );
}
