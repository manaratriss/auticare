import { Title, Table, Group, Badge, Paper, Text, Avatar } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import * as AdminService from '../services/adminService';

export function UserManagement() {
    const { data: users, isLoading, error } = useQuery({
        queryKey: ['users'],
        queryFn: AdminService.getUsers,
    });

    const rows = users?.map((user: AdminService.User) => (
        <Table.Tr key={user.id}>
            <Table.Td>#{user.id}</Table.Td>
            <Table.Td>
                <Group gap="sm">
                    <Avatar color="initials" name={user.name} radius="xl" />
                    <div>
                        <Text fw={500}>{user.name}</Text>
                        <Text size="xs" c="dimmed">{user.email}</Text>
                    </div>
                </Group>
            </Table.Td>
            <Table.Td>
                <Badge
                    color={user.role === 'ADMIN' ? 'red' : user.role === 'PARENT' ? 'blue' : 'green'}
                    variant="light"
                >
                    {user.role === 'ADMIN' ? 'مسؤول' : user.role === 'PARENT' ? 'ولي أمر' : user.role}
                </Badge>
            </Table.Td>
            <Table.Td>{new Date(user.created_at).toLocaleDateString('ar-EG')}</Table.Td>
        </Table.Tr>
    ));

    return (
        <div>
            <Group justify="space-between" mb="lg">
                <Title order={2}>إدارة المستخدمين</Title>
            </Group>

            <Paper withBorder p="md" radius="md" shadow="sm">
                <Table verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>المعرف</Table.Th>
                            <Table.Th>المستخدم</Table.Th>
                            <Table.Th>الصلاحية</Table.Th>
                            <Table.Th>تاريخ الانضمام</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {isLoading ? (
                            <Table.Tr><Table.Td colSpan={4} align="center">جاري التحميل...</Table.Td></Table.Tr>
                        ) : error ? (
                            <Table.Tr><Table.Td colSpan={4} c="red" align="center">خطأ في تحميل المستخدمين</Table.Td></Table.Tr>
                        ) : (
                            rows
                        )}
                        {users?.length === 0 && <Table.Tr><Table.Td colSpan={4} align="center">لا يوجد مستخدمين</Table.Td></Table.Tr>}
                    </Table.Tbody>
                </Table>
            </Paper>
        </div>
    );
}
