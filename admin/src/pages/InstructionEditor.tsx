import { Container, Title, Button, Group, Loader, Center, Text, Paper, Stack, Badge, Notification, Textarea, Table, Code, Divider } from '@mantine/core';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import * as AdminService from '../services/adminService';
import { useState, useEffect } from 'react';

function severityColor(label: string): string {
    const l = label.toLowerCase();
    if (l.includes('high') || l.includes('شديد')) return 'red';
    if (l.includes('average') || l.includes('متوسط')) return 'orange';
    if (l.includes('low') || l.includes('بسيط') || l.includes('خفيف')) return 'green';
    return 'blue';
}

export function InstructionEditor() {
    const { subscaleId } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const id = Number(subscaleId);

    const [generalContent, setGeneralContent] = useState('');
    const [severityEdits, setSeverityEdits] = useState<Record<string, string>>({});
    const [savedOnce, setSavedOnce] = useState(false);

    const { data: subscales } = useQuery({
        queryKey: ['subscales'],
        queryFn: AdminService.getSubscales,
    });

    const subscale = (subscales || []).find((s: AdminService.Subscale) => s.id === id);

    const { data: severityLabels } = useQuery({
        queryKey: ['severity-labels'],
        queryFn: AdminService.getSeverityLabels,
    });

    const { data: instruction, isLoading } = useQuery({
        queryKey: ['instruction', id],
        queryFn: () => AdminService.getInstruction(id),
        retry: false,
    });

    useEffect(() => {
        if (instruction) {
            setGeneralContent(instruction.general_content || '');
            const edits: Record<string, string> = {};
            if (instruction.severity_content) {
                for (const item of instruction.severity_content) {
                    edits[item.severity_label] = item.content || '';
                }
            }
            setSeverityEdits(edits);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [instruction === undefined]);

    const createMutation = useMutation({
        mutationFn: AdminService.createInstruction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['instructions'] });
            queryClient.invalidateQueries({ queryKey: ['instruction', id] });
            setSavedOnce(true);
        },
    });

    const updateMutation = useMutation({
        mutationFn: (data: { id: number; content: { generalContent: string; severityContent: AdminService.SeverityContentItem[] } }) =>
            AdminService.updateInstruction(data.id, data.content),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['instructions'] });
            queryClient.invalidateQueries({ queryKey: ['instruction', id] });
            setSavedOnce(true);
        },
    });

    const handleSave = () => {
        const severityContent: AdminService.SeverityContentItem[] = [];
        for (const label of (severityLabels || [])) {
            const content = severityEdits[label] || '';
            severityContent.push({ severity_label: label, content });
        }

        if (instruction) {
            updateMutation.mutate({
                id: instruction.id,
                content: { generalContent, severityContent },
            });
        } else {
            createMutation.mutate({ subscaleId: id, generalContent, severityContent });
        }
    };

    if (isLoading) {
        return <Center h={400}><Loader size="lg" /></Center>;
    }

    const isSaving = createMutation.isPending || updateMutation.isPending;

    return (
        <Container size="lg" py="xl">
            <Group justify="space-between" mb="lg">
                <div>
                    <Title order={2}>
                        إرشادات: {subscale?.title_ar || `مجال ${id}`}
                    </Title>
                    {subscale && (
                        <Badge mt="xs" color={subscale.child_type === 'VERBAL' ? 'blue' : subscale.child_type === 'NON_VERBAL' ? 'violet' : 'teal'}>
                            {subscale.child_type === 'VERBAL' ? 'لفظي' : subscale.child_type === 'NON_VERBAL' ? 'غير لفظي' : 'كلاهما'}
                        </Badge>
                    )}
                </div>
                <Button variant="light" onClick={() => navigate('/instructions')}>عودة</Button>
            </Group>

            {savedOnce && !isSaving && (
                <Notification color="green" mb="md" onClose={() => setSavedOnce(false)}>
                    تم حفظ الإرشادات بنجاح
                </Notification>
            )}

            <Stack gap="xl">
                <Paper withBorder p="md" radius="md">
                    <Group mb="sm">
                        <Badge color="gray" size="lg">دليل تنسيق النص</Badge>
                    </Group>
                    <Text size="xs" c="dimmed" mb="xs">استخدمي التنسيق التالي لكتابة الإرشادات:</Text>
                    <Table striped highlightOnHover withTableBorder withColumnBorders>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>التنسيق</Table.Th>
                                <Table.Th>الكتابة</Table.Th>
                                <Table.Th>النتيجة</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            <Table.Tr>
                                <Table.Td>عنوان رئيسي</Table.Td>
                                <Table.Td><Code>## عنوان</Code></Table.Td>
                                <Table.Td><Text fw={700} fz="lg">عنوان</Text></Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>عنوان فرعي</Table.Td>
                                <Table.Td><Code>### عنوان فرعي</Code></Table.Td>
                                <Table.Td><Text fw={600}>عنوان فرعي</Text></Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>نقطة قائمة</Table.Td>
                                <Table.Td><Code>- نص النقطة</Code></Table.Td>
                                <Table.Td>• نص النقطة</Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>نقطة فرعية</Table.Td>
                                <Table.Td><Code>&nbsp;&nbsp;- نقطة فرعية</Code></Table.Td>
                                <Table.Td style={{paddingRight: 20}}>• نقطة فرعية</Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>نص عريض</Table.Td>
                                <Table.Td><Code>**نص عريض**</Code></Table.Td>
                                <Table.Td><Text fw={700}>نص عريض</Text></Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>جدول</Table.Td>
                                <Table.Td><Code>{'| عمود ۱ | عمود ۲ |\\n|--------|--------|\\n| قيمة ۱ | قيمة ۲ |'}</Code></Table.Td>
                                <Table.Td>يظهر كجدول في التطبيق</Table.Td>
                            </Table.Tr>
                            <Table.Tr>
                                <Table.Td>فاصل</Table.Td>
                                <Table.Td><Code>---</Code></Table.Td>
                                <Table.Td><Divider /></Table.Td>
                            </Table.Tr>
                        </Table.Tbody>
                    </Table>
                </Paper>

                <Paper withBorder p="md" radius="md">
                    <Group mb="sm">
                        <Badge color="teal" size="lg">إرشادات عامة</Badge>
                        <Text size="xs" c="dimmed">تظهر دائماً بغض النظر عن مستوى الشدة</Text>
                    </Group>
                    <Textarea
                        value={generalContent}
                        onChange={(e) => setGeneralContent(e.target.value)}
                        placeholder="اكتبي الإرشادات العامة هنا...&#10;&#10;يمكنك استخدام تنسيق Markdown:&#10;## عنوان رئيسي&#10;### عنوان فرعي&#10;- نقطة&#10;| عمود 1 | عمود 2 |&#10;|--------|--------|&#10;| قيمة | قيمة |"
                        minRows={8}
                        autosize
                        maxRows={25}
                        dir="rtl"
                        styles={{
                            input: {
                                fontFamily: 'Tajawal, sans-serif',
                                fontSize: 14,
                                lineHeight: 1.8,
                            }
                        }}
                    />
                </Paper>

                {(severityLabels || []).length === 0 && (
                    <Paper withBorder p="md" radius="md" bg="orange.0">
                        <Text size="sm" c="orange.8">
                            لم يتم تحديد مستويات شدة بعد. أضف مستويات الشدة من صفحة "إدارة التقييم والنتائج" أولاً.
                        </Text>
                    </Paper>
                )}

                {(severityLabels || []).map((label: string) => (
                    <Paper key={label} withBorder p="md" radius="md">
                        <Group mb="sm">
                            <Badge color={severityColor(label)} size="lg">
                                إرشادات: {label}
                            </Badge>
                            <Text size="xs" c="dimmed">
                                تظهر عندما تكون نتيجة التقييم "{label}"
                            </Text>
                        </Group>
                        <Textarea
                            value={severityEdits[label] || ''}
                            onChange={(e) => setSeverityEdits((prev) => ({ ...prev, [label]: e.target.value }))}
                            placeholder="اكتبي إرشادات مستوى الشدة هنا..."
                            minRows={8}
                            autosize
                            maxRows={25}
                            dir="rtl"
                            styles={{
                                input: {
                                    fontFamily: 'Tajawal, sans-serif',
                                    fontSize: 14,
                                    lineHeight: 1.8,
                                }
                            }}
                        />
                    </Paper>
                ))}
            </Stack>

            <Group justify="flex-end" mt="xl">
                <Button
                    size="lg"
                    loading={isSaving}
                    onClick={handleSave}
                >
                    حفظ الإرشادات
                </Button>
            </Group>
        </Container>
    );
}
