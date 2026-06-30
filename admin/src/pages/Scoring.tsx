import { Title, Button, Table, Group, Badge, Modal, TextInput, Paper, ActionIcon, Tooltip } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import * as AdminService from '../services/adminService';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconCheck, IconPlus } from '@tabler/icons-react';

export function Scoring() {
    const [opened, { open, close }] = useDisclosure(false);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const { data: versions, isLoading } = useQuery({
        queryKey: ['versions'],
        queryFn: AdminService.getVersions,
    });

    const createMutation = useMutation({
        mutationFn: AdminService.createVersion,
        onSuccess: () => {
            notifications.show({ title: 'نجاح', message: 'تم إنشاء الإصدار بنجاح', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['versions'] });
            close();
        },
    });

    const activateMutation = useMutation({
        mutationFn: AdminService.activateVersion,
        onSuccess: () => {
            notifications.show({ title: 'نجاح', message: 'تم تفعيل الإصدار', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['versions'] });
        },
    });

    const form = useForm({
        initialValues: { name: '' },
        validate: { name: (value) => value.length > 0 ? null : 'مطلوب' },
    });

    const rows = versions?.map((v: any) => (
        <Table.Tr key={v.id}>
            <Table.Td>{v.id}</Table.Td>
            <Table.Td fw={700}>{v.version_name}</Table.Td>
            <Table.Td>
                {v.is_active ? (
                    <Badge color="green" variant="light">نشط</Badge>
                ) : (
                    <Badge color="gray" variant="light">غير نشط</Badge>
                )}
            </Table.Td>
            <Table.Td>{new Date(v.created_at).toLocaleDateString('ar-EG')}</Table.Td>
            <Table.Td>
                <Group gap="xs">
                    {!v.is_active && (
                        <Tooltip label="تفعيل الإصدار">
                            <ActionIcon variant="light" color="blue" onClick={() => activateMutation.mutate(v.id)}>
                                <IconCheck size={18} />
                            </ActionIcon>
                        </Tooltip>
                    )}
                    <Button leftSection={<IconEdit size={16} />} size="xs" variant="default" onClick={() => navigate(`/scoring/${v.id}`)}>
                        تعديل القواعد
                    </Button>
                </Group>
            </Table.Td>
        </Table.Tr>
    ));

    return (
        <div>
            <Group justify="space-between" mb="lg">
                <Title order={2}>إعدادات التقييم</Title>
                <Button leftSection={<IconPlus size={18} />} onClick={open}>إصدار جديد</Button>
            </Group>

            <Paper withBorder p="md" radius="md">
                <Table striped highlightOnHover withTableBorder>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>#</Table.Th>
                            <Table.Th>اسم الإصدار</Table.Th>
                            <Table.Th>الحالة</Table.Th>
                            <Table.Th>تاريخ الإنشاء</Table.Th>
                            <Table.Th>الإجراءات</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {isLoading ? <Table.Tr><Table.Td colSpan={5}>جاري التحميل...</Table.Td></Table.Tr> : rows}
                    </Table.Tbody>
                </Table>
            </Paper>

            <Modal opened={opened} onClose={close} title="إنشاء إصدار تقييم جديد">
                <form onSubmit={form.onSubmit((values) => createMutation.mutate(values.name))}>
                    <TextInput label="اسم الإصدار" placeholder="مثال: v2.0.0" data-autofocus required {...form.getInputProps('name')} />
                    <Group justify="flex-end" mt="md">
                        <Button type="submit" loading={createMutation.isPending}>إنشاء</Button>
                    </Group>
                </form>
            </Modal>
        </div>
    );
}
