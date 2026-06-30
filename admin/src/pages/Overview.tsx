import { Container, Title, Loader, Center, Text, Badge, Group, Accordion, Paper, Stack, ThemeIcon, Box, Divider } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import * as AdminService from '../services/adminService';
import { IconUsers, IconMoodKid, IconClipboard, IconAlertTriangle } from '@tabler/icons-react';

function severityColor(severity: string) {
    const s = (severity || '').toLowerCase();
    if (s.includes('high') || s.includes('شديد')) return 'red';
    if (s.includes('average') || s.includes('متوسط')) return 'orange';
    if (s.includes('low') || s.includes('بسيط') || s.includes('خفيف')) return 'green';
    return 'gray';
}

function severityLabel(severity: string) {
    const s = (severity || '').toLowerCase();
    if (s.includes('high') || s.includes('شديد')) return 'شديد';
    if (s.includes('average') || s.includes('متوسط')) return 'متوسط';
    if (s.includes('very low') || s.includes('بسيط') || s.includes('خفيف')) return 'بسيط';
    return severity;
}

export function Overview() {
    const { data: overview, isLoading } = useQuery({
        queryKey: ['overview'],
        queryFn: AdminService.getOverview,
    });

    if (isLoading) {
        return <Center h={400}><Loader size="lg" /></Center>;
    }

    if (!overview || overview.length === 0) {
        return (
            <Container size="xl" py="xl">
                <Title order={2} mb="lg">نظرة عامة</Title>
                <Center h={200}>
                    <Text c="dimmed">لا يوجد أولياء أمور مسجلين بعد</Text>
                </Center>
            </Container>
        );
    }

    return (
        <Container size="xl" py="xl">
            <Title order={2} mb="lg">نظرة عامة على المستخدمين والنتائج</Title>

            <Accordion variant="separated" multiple>
                {overview.map((parent: AdminService.OverviewParent) => (
                    <Accordion.Item key={parent.id} value={`parent-${parent.id}`}>
                        <Accordion.Control>
                            <Group>
                                <ThemeIcon size="lg" variant="light" color="teal">
                                    <IconUsers size={18} />
                                </ThemeIcon>
                                <div>
                                    <Text fw={600}>{parent.name}</Text>
                                    <Text size="xs" c="dimmed">{parent.email}</Text>
                                </div>
                                <Badge variant="light" color="teal">{parent.children.length} أطفال</Badge>
                            </Group>
                        </Accordion.Control>
                        <Accordion.Panel>
                            {parent.children.length === 0 ? (
                                <Text c="dimmed" size="sm">لا يوجد أطفال مسجلين</Text>
                            ) : (
                                <Accordion variant="separated" multiple>
                                    {parent.children.map((child: AdminService.OverviewChild) => (
                                        <Accordion.Item key={child.id} value={`child-${child.id}`}>
                                            <Accordion.Control>
                                                <Group>
                                                    <ThemeIcon size="md" variant="light" color={child.gender === 'MALE' ? 'blue' : 'pink'}>
                                                        <IconMoodKid size={16} />
                                                    </ThemeIcon>
                                                    <div>
                                                        <Text fw={500}>{child.name}</Text>
                                                        <Group gap="xs">
                                                            <Badge size="xs" color={child.type === 'VERBAL' ? 'blue' : 'violet'}>
                                                                {child.type === 'VERBAL' ? 'لفظي' : 'غير لفظي'}
                                                            </Badge>
                                                            <Badge size="xs" color="gray">{child.assessments.length} تقييم</Badge>
                                                        </Group>
                                                    </div>
                                                </Group>
                                            </Accordion.Control>
                                            <Accordion.Panel>
                                                {child.assessments.length === 0 ? (
                                                    <Text c="dimmed" size="sm">لا يوجد تقييمات بعد</Text>
                                                ) : (
                                                    <Stack gap="sm">
                                                        {child.assessments.map((assessment: AdminService.OverviewAssessment, idx: number) => (
                                                            <Paper key={assessment.id} withBorder p="sm" radius="md">
                                                                <Group justify="space-between" mb="xs">
                                                                    <Group>
                                                                        <ThemeIcon size="sm" variant="light" color="teal">
                                                                            <IconClipboard size={14} />
                                                                        </ThemeIcon>
                                                                        <Text size="sm" fw={500}>
                                                                            تقييم #{idx + 1}
                                                                        </Text>
                                                                        <Text size="xs" c="dimmed">
                                                                            {new Date(assessment.date_taken).toLocaleDateString('ar-AE')}
                                                                        </Text>
                                                                    </Group>
                                                                    <Group>
                                                                        <Badge color={severityColor(assessment.final_severity)}>
                                                                            {severityLabel(assessment.final_severity)}
                                                                        </Badge>
                                                                        <Badge variant="outline" color="blue">
                                                                            {assessment.percentile_rank}
                                                                        </Badge>
                                                                    </Group>
                                                                </Group>
                                                                <Divider my="xs" />
                                                                <Box>
                                                                    {assessment.details.map((detail: AdminService.OverviewDetail) => (
                                                                        <Group key={detail.id} justify="space-between" py={3}>
                                                                            <Group gap="xs">
                                                                                {detail.is_weak && (
                                                                                    <ThemeIcon size="xs" variant="light" color="red">
                                                                                        <IconAlertTriangle size={10} />
                                                                                    </ThemeIcon>
                                                                                )}
                                                                                <Text size="xs">{detail.subscale_title_ar}</Text>
                                                                            </Group>
                                                                            <Group gap="xs">
                                                                                <Text size="xs" c="dimmed">
                                                                                    نعم: {detail.yes_count}/{detail.total_questions}
                                                                                </Text>
                                                                                {detail.is_weak ? (
                                                                                    <Badge size="xs" color="red">ضعف</Badge>
                                                                                ) : (
                                                                                    <Badge size="xs" color="green" variant="light">سليم</Badge>
                                                                                )}
                                                                            </Group>
                                                                        </Group>
                                                                    ))}
                                                                </Box>
                                                            </Paper>
                                                        ))}
                                                    </Stack>
                                                )}
                                            </Accordion.Panel>
                                        </Accordion.Item>
                                    ))}
                                </Accordion>
                            )}
                        </Accordion.Panel>
                    </Accordion.Item>
                ))}
            </Accordion>
        </Container>
    );
}
