import { SimpleGrid, Paper, Text, ThemeIcon, Title } from '@mantine/core';
import { IconUsers, IconMoodKid, IconReportAnalytics, IconCheck } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import * as AdminService from '../services/adminService';

function StatsCard({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) {
    return (
        <Paper withBorder p="md" radius="md" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
                <Text size="xs" color="dimmed" fw={700} tt="uppercase">
                    {title}
                </Text>
                <Text fw={700} size="xl">
                    {value}
                </Text>
            </div>
            <ThemeIcon color={color} variant="light" size={38} radius="md">
                <Icon size="1.8rem" stroke={1.5} />
            </ThemeIcon>
        </Paper>
    );
}

export function Dashboard() {
    const { data: stats, isLoading } = useQuery({ 
        queryKey: ['adminStats'], 
        queryFn: AdminService.getStats 
    });

    return (
        <div>
            <Title order={2} mb="lg">لوحة التحكم</Title>

            <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
                <StatsCard 
                    title="المستخدمين المسجلين" 
                    value={isLoading ? '...' : stats?.users || '0'} 
                    icon={IconUsers} 
                    color="blue" 
                />
                <StatsCard 
                    title="الأطفال" 
                    value={isLoading ? '...' : stats?.children || '0'} 
                    icon={IconMoodKid} 
                    color="teal" 
                />
                <StatsCard 
                    title="التقييمات المكتملة" 
                    value={isLoading ? '...' : stats?.assessments || '0'} 
                    icon={IconCheck} 
                    color="green" 
                />
                <StatsCard 
                    title="إصدارات التقييم النشطة" 
                    value={isLoading ? '...' : stats?.activeVersions || '0'} 
                    icon={IconReportAnalytics} 
                    color="violet" 
                />
            </SimpleGrid>

            {/* We can add a chart or recent activity list here later */}
            <Paper withBorder p="md" radius="md" mt="lg">
                <Text fw={500} size="lg" mb="md">مرحبًا بك في لوحة تحكم أوتيكير</Text>
                <Text c="dimmed">يمكنك إدارة المستخدمين، الأطفال، وإعدادات التقييم من القائمة الجانبية.</Text>
            </Paper>
        </div>
    );
}
