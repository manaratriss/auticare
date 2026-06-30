// import { Container, Title, Table, Badge, Button, Group, Loader, Center, Text } from '@mantine/core';
// import { useQuery } from '@tanstack/react-query';
// import { useNavigate } from 'react-router-dom';
// import * as AdminService from '../services/adminService';

// export function Instructions() {
//     const navigate = useNavigate();

//     const { data: subscales, isLoading: loadingSubscales } = useQuery({
//         queryKey: ['subscales'],
//         queryFn: AdminService.getSubscales,
//     });

//     const { data: instructions, isLoading: loadingInstructions } = useQuery({
//         queryKey: ['instructions'],
//         queryFn: AdminService.getInstructions,
//     });

//     if (loadingSubscales || loadingInstructions) {
//         return <Center h={400}><Loader size="lg" /></Center>;
//     }

//     const instructionMap = new Map<number, AdminService.SubscaleInstruction>();
//     (instructions || []).forEach((i: AdminService.SubscaleInstruction) => instructionMap.set(i.subscale_id, i));

//     const subscaleRows = (subscales || []).map((s: AdminService.Subscale) => {
//         const instr = instructionMap.get(s.id);
//         const hasGeneral = instr && instr.general_content && instr.general_content.trim().length > 0;
//         const severityCount = instr?.severity_content?.length || 0;
//         const hasSomeSeverity = severityCount > 0;

//         return (
//             <Table.Tr key={s.id}>
//                 <Table.Td>{s.title_ar}</Table.Td>
//                 <Table.Td>
//                     <Badge color={s.child_type === 'VERBAL' ? 'blue' : s.child_type === 'NON_VERBAL' ? 'violet' : 'teal'}>
//                         {s.child_type === 'VERBAL' ? 'لفظي' : s.child_type === 'NON_VERBAL' ? 'غير لفظي' : 'كلاهما'}
//                     </Badge>
//                 </Table.Td>
//                 <Table.Td>
//                     {instr ? (
//                         hasGeneral && hasSomeSeverity ? (
//                             <Badge color="green">مكتمل ({severityCount} شدة)</Badge>
//                         ) : (
//                             <Badge color="yellow">غير مكتمل</Badge>
//                         )
//                     ) : (
//                         <Badge color="red">فارغ</Badge>
//                     )}
//                 </Table.Td>
//                 <Table.Td>
//                     <Button
//                         size="xs"
//                         variant="light"
//                         onClick={() => navigate(`/instructions/${s.id}`)}
//                     >
//                         {instr ? 'تعديل الإرشادات' : 'إضافة إرشادات'}
//                     </Button>
//                 </Table.Td>
//             </Table.Tr>
//         );
//     });

//     return (
//         <Container size="xl" py="xl">
//             <Group justify="space-between" mb="lg">
//                 <Title order={2}>إرشادات المجالات الفرعية</Title>
//                 <Text size="sm" c="dimmed">أضفي إرشادات لكل مجال فرعي تظهر لأولياء الأمور بناءً على نتائج التقييم</Text>
//             </Group>

//             <Table striped highlightOnHover withTableBorder>
//                 <Table.Thead>
//                     <Table.Tr>
//                         <Table.Th>المجال الفرعي</Table.Th>
//                         <Table.Th>نوع الطفل</Table.Th>
//                         <Table.Th>حالة الإرشادات</Table.Th>
//                         <Table.Th>إجراء</Table.Th>
//                     </Table.Tr>
//                 </Table.Thead>
//                 <Table.Tbody>{subscaleRows}</Table.Tbody>
//             </Table>
//         </Container>
//     );
// }

import { Container, Title, Table, Badge, Button, Group, Loader, Center, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import * as AdminService from '../services/adminService';

export function Instructions() {
    const navigate = useNavigate();

    const { data: subscales, isLoading: loadingSubscales } = useQuery({
        queryKey: ['subscales'],
        queryFn: AdminService.getSubscales,
    });

    const { data: instructions, isLoading: loadingInstructions } = useQuery({
        queryKey: ['instructions'],
        queryFn: AdminService.getInstructions,
    });

    if (loadingSubscales || loadingInstructions) {
        return <Center h={400}><Loader size="lg" /></Center>;
    }

    const instructionMap = new Map<number, AdminService.SubscaleInstruction>();
    (instructions || []).forEach((i: AdminService.SubscaleInstruction) => instructionMap.set(i.subscale_id, i));

    const subscaleRows = (subscales || []).map((s: AdminService.Subscale) => {
        const instr = instructionMap.get(s.id);
        const hasGeneral = instr && instr.general_content && instr.general_content.trim().length > 0;
        const filledSeverity = (instr?.severity_content || []).filter(
            (item: AdminService.SeverityContentItem) => item.content && item.content.trim().length > 0
        );
        const severityCount = filledSeverity.length;
        const hasSomeSeverity = severityCount > 0;

        return (
            <Table.Tr key={s.id}>
                <Table.Td>{s.title_ar}</Table.Td>
                <Table.Td>
                    <Badge color={s.child_type === 'VERBAL' ? 'blue' : s.child_type === 'NON_VERBAL' ? 'violet' : 'teal'}>
                        {s.child_type === 'VERBAL' ? 'لفظي' : s.child_type === 'NON_VERBAL' ? 'غير لفظي' : 'كلاهما'}
                    </Badge>
                </Table.Td>
                <Table.Td>
                    {instr ? (
                        hasGeneral && hasSomeSeverity ? (
                            <Badge color="green">مكتمل ({severityCount} شدة)</Badge>
                        ) : (
                            <Badge color="yellow">غير مكتمل</Badge>
                        )
                    ) : (
                        <Badge color="red">فارغ</Badge>
                    )}
                </Table.Td>
                <Table.Td>
                    <Button
                        size="xs"
                        variant="light"
                        onClick={() => navigate(`/instructions/${s.id}`)}
                    >
                        {instr ? 'تعديل الإرشادات' : 'إضافة إرشادات'}
                    </Button>
                </Table.Td>
            </Table.Tr>
        );
    });

    return (
        <Container size="xl" py="xl">
            <Group justify="space-between" mb="lg">
                <Title order={2}>إرشادات المجالات الفرعية</Title>
                <Text size="sm" c="dimmed">أضفي إرشادات لكل مجال فرعي تظهر لأولياء الأمور بناءً على نتائج التقييم</Text>
            </Group>

            <Table striped highlightOnHover withTableBorder>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>المجال الفرعي</Table.Th>
                        <Table.Th>نوع الطفل</Table.Th>
                        <Table.Th>حالة الإرشادات</Table.Th>
                        <Table.Th>إجراء</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>{subscaleRows}</Table.Tbody>
            </Table>
        </Container>
    );
}