import { Title, Table, Group, Badge, Paper, Text, ActionIcon, Tooltip, ThemeIcon } from '@mantine/core';
import { IconEye, IconTrash, IconUser } from '@tabler/icons-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as AdminService from '../services/adminService';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';

export function ChildManagement() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { data: children, isLoading, error } = useQuery({
        queryKey: ['children'],
        queryFn: AdminService.getChildren,
    });

    const deleteMutation = useMutation({
        mutationFn: AdminService.deleteChild,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['children'] });
            notifications.show({
                title: 'تم الحذف',
                message: 'تم حذف ملف الطفل بنجاح',
                color: 'green',
            });
        },
        onError: () => {
            notifications.show({
                title: 'خطأ',
                message: 'فشل في حذف ملف الطفل',
                color: 'red',
            });
        }
    });

    const handleDelete = (id: number) => {
        if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا الطفل؟ لا يمكن التراجع عن هذا الإجراء.')) {
            deleteMutation.mutate(id);
        }
    };

    const getChildTypeLabel = (type: string | null | undefined) => {
        if (!type) return 'غير محدد';
        switch (type) {
            case 'VERBAL': return 'ناطق';
            case 'NON_VERBAL': return 'غير ناطق';
            default: return type;
        }
    };

    const rows = children?.map((child: AdminService.Child) => (
        <Table.Tr key={child.id}>
            <Table.Td>#{child.id}</Table.Td>
            <Table.Td>
                <Group gap="sm">
                    <ThemeIcon variant="light" color={child.gender === 'MALE' ? 'blue' : 'pink'} radius="xl">
                        <IconUser size={16} />
                    </ThemeIcon>
                    <Text fw={500}>{child.name}</Text>
                </Group>
            </Table.Td>
            <Table.Td>
                <Badge variant="outline" color={child.gender === 'MALE' ? 'blue' : 'pink'}>
                    {child.gender === 'MALE' ? 'ذكر' : child.gender === 'FEMALE' ? 'أنثى' : child.gender}
                </Badge>
            </Table.Td>
            <Table.Td>{child.dob ? new Date(child.dob).toLocaleDateString('ar-EG', { timeZone: 'UTC' }) : 'غير محدد'}</Table.Td>
            <Table.Td>
                <Badge variant="light" color={child.type === 'VERBAL' ? 'teal' : child.type === 'NON_VERBAL' ? 'orange' : 'gray'}>
                    {getChildTypeLabel(child.type)}
                </Badge>
            </Table.Td>
            <Table.Td>{child.parent_name || `ولي الأمر #${child.parent_id}`}</Table.Td>
            <Table.Td>
                <Tooltip label="تقرير تنمية المهارات">
                    <ActionIcon color="teal" variant="subtle" onClick={() => navigate(`/children/${child.id}/skills`)}>
                        <IconEye size={18} />
                    </ActionIcon>
                </Tooltip>
                <Tooltip label="حذف">
                    <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(child.id)}>
                        <IconTrash size={18} />
                    </ActionIcon>
                </Tooltip>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <div>
            <Group justify="space-between" mb="lg">
                <Title order={2}>إدارة الأطفال</Title>
            </Group>
            <Paper withBorder p="md" radius="md" shadow="sm">
                <Table verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>المعرف</Table.Th>
                            <Table.Th>الاسم</Table.Th>
                            <Table.Th>الجنس</Table.Th>
                            <Table.Th>تاريخ الميلاد</Table.Th>
                            <Table.Th>التصنيف</Table.Th>
                            <Table.Th>ولي الأمر</Table.Th>
                            <Table.Th>إجراءات</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {isLoading ? (
                            <Table.Tr><Table.Td colSpan={7} align="center">جاري التحميل...</Table.Td></Table.Tr>
                        ) : error ? (
                            <Table.Tr><Table.Td colSpan={7} c="red" align="center">خطأ في تحميل بيانات الأطفال</Table.Td></Table.Tr>
                        ) : (
                            rows
                        )}
                        {children?.length === 0 && <Table.Tr><Table.Td colSpan={7} align="center">لا يوجد أطفال مسجلين</Table.Td></Table.Tr>}
                    </Table.Tbody>
                </Table>
            </Paper>
        </div>
    );
}
