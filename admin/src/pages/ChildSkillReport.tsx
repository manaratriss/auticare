// import { Anchor, Badge, Button, Container, Group, Image, Stack, Table, Text, Title, Accordion, Paper, ThemeIcon, Divider, SimpleGrid } from '@mantine/core';
// import { IconArrowRight, IconCalendar, IconAlertTriangle, IconTrendingUp, IconTrendingDown, IconHourglassHigh, IconMicrophone, IconCards, IconAward } from '@tabler/icons-react';
// import { useQuery } from '@tanstack/react-query';
// import { useNavigate, useParams } from 'react-router-dom';
// import * as SkillCardService from '../services/skillCardService';

// export default function ChildSkillReport() {
//   const { childId } = useParams();
//   const navigate = useNavigate();
//   const reportQuery = useQuery({
//     queryKey: ['child-skill-report', childId],
//     queryFn: () => SkillCardService.getChildReport(Number(childId)),
//   });

//   if (reportQuery.isLoading) return <Text p="xl">جاري التحميل...</Text>;
//   if (reportQuery.error || !reportQuery.data) return <Text c="red" p="xl">تعذر تحميل التقرير.</Text>;
//   const { child, cards } = reportQuery.data;

//   const formatDuration = (seconds: number | null) => {
//     if (seconds === null) return 'قيد التقدم...';
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     if (mins > 0) {
//       return `${mins} دقيقة و ${secs} ثانية`;
//     }
//     return `${secs} ثانية`;
//   };

//   const renderEnhancementBadge = (enhancement: number | null) => {
//     if (enhancement === null) {
//       return <Badge color="blue" variant="light">أول محاولة</Badge>;
//     }
//     if (enhancement > 0) {
//       return (
//         <Badge color="green" variant="filled" leftSection={<IconTrendingUp size={12} />}>
//           +{enhancement}%
//         </Badge>
//       );
//     }
//     if (enhancement < 0) {
//       return (
//         <Badge color="red" variant="filled" leftSection={<IconTrendingDown size={12} />}>
//           {enhancement}%
//         </Badge>
//       );
//     }
//     return <Badge color="gray" variant="light">ثابت (0%)</Badge>;
//   };

//   return (
//     <Container size="lg" py="xl">
//       <Group mb="xl">
//         <Button variant="subtle" leftSection={<IconArrowRight size={18} />} onClick={() => navigate('/children')}>رجوع</Button>
//         <div>
//           <Title order={2}>تقرير تنمية المهارات: {child.name}</Title>
//           <Text c="dimmed">{child.type === 'VERBAL' ? 'طفل ناطق' : 'طفل غير ناطق'}</Text>
//         </div>
//       </Group>

//       <Stack>
//         {cards.length === 0 && (
//           <Paper withBorder p="xl" radius="md" style={{ textAlign: 'center' }}>
//             <Text c="dimmed">لم يفتح الطفل أي كروت حتى الآن.</Text>
//           </Paper>
//         )}

//         <Accordion variant="separated">
//           {cards.map(card => {
//             const bestPerformance = card.attempts.length > 0 
//               ? Math.max(...card.attempts.map(a => a.performance_percentage))
//               : 0;

//             return (
//               <Accordion.Item key={card.card_id} value={`card-${card.card_id}`}>
//                 <Accordion.Control>
//                   <Group justify="space-between" wrap="nowrap">
//                     <Group gap="md">
//                       <Image src={SkillCardService.mediaUrl(card.image_url)} w={60} h={60} fit="contain" radius="md" />
//                       <div>
//                         <Title order={4}>{card.title_ar}</Title>
//                         <Text size="xs" c="dimmed">{card.description || 'لا يوجد وصف'}</Text>
//                       </div>
//                     </Group>
//                     <Group gap="xs">
//                       <Badge color="indigo" variant="light">
//                         {card.attempts.length} محاولات
//                       </Badge>
//                       {card.attempts.length > 0 && (
//                         <Badge color="yellow" variant="light" leftSection={<IconAward size={12} />}>
//                           أفضل أداء: {bestPerformance}%
//                         </Badge>
//                       )}
//                     </Group>
//                   </Group>
//                 </Accordion.Control>
//                 <Accordion.Panel>
//                   <Divider mb="md" />
                  
//                   <Accordion variant="contained" defaultValue={`attempt-${card.attempts[0]?.attempt_id}`}>
//                     {card.attempts.map((attempt, index) => {
//                       const attemptNumber = card.attempts.length - index;
//                       return (
//                         <Accordion.Item key={attempt.attempt_id} value={`attempt-${attempt.attempt_id}`}>
//                           <Accordion.Control>
//                             <Group justify="space-between">
//                               <Group gap="sm">
//                                 <ThemeIcon color="teal" variant="light" size="sm">
//                                   <IconCards size={14} />
//                                 </ThemeIcon>
//                                 <Text fw={600}>محاولة #{attemptNumber}</Text>
//                                 <Badge color={attempt.status === 'COMPLETED' ? 'teal' : 'orange'} size="sm">
//                                   {attempt.status === 'COMPLETED' ? 'مكتمل' : 'قيد التنفيذ'}
//                                 </Badge>
//                               </Group>
//                               <Group gap="sm">
//                                 <Text size="xs" c="dimmed" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
//                                   <IconCalendar size={12} />
//                                   {new Date(attempt.opened_at).toLocaleDateString('ar-EG')}
//                                 </Text>
//                                 <Badge color="violet" variant="light">
//                                   الأداء: {attempt.performance_percentage}%
//                                 </Badge>
//                                 {renderEnhancementBadge(attempt.performance_enhancement)}
//                               </Group>
//                             </Group>
//                           </Accordion.Control>
//                           <Accordion.Panel>
//                             <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="blue" variant="light"><IconHourglassHigh size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">الوقت المستغرق</Text>
//                                     <Text size="sm" fw={600}>{formatDuration(attempt.duration_seconds)}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="red" variant="light"><IconAlertTriangle size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تنبيهات السرعة</Text>
//                                     <Text size="sm" fw={600}>{attempt.timing_warning_count}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="teal" variant="light"><IconAward size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تاريخ البدء</Text>
//                                     <Text size="sm" fw={600}>{new Date(attempt.opened_at).toLocaleTimeString('ar-EG')}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                             </SimpleGrid>

//                             <Table withTableBorder withColumnBorders mb="md">
//                               <Table.Thead>
//                                 <Table.Tr>
//                                   <Table.Th>اللعبة</Table.Th>
//                                   <Table.Th>التصنيف</Table.Th>
//                                   <Table.Th>الحالة</Table.Th>
//                                   <Table.Th>تنبيهات السرعة</Table.Th>
//                                 </Table.Tr>
//                               </Table.Thead>
//                               <Table.Tbody>
//                                 {attempt.games.map(game => (
//                                   <Table.Tr key={game.category_id}>
//                                     <Table.Td>{game.game_name}</Table.Td>
//                                     <Table.Td>{game.name}</Table.Td>
//                                     <Table.Td>
//                                       <Badge color={game.completed_at ? 'teal' : 'gray'} variant="light" size="xs">
//                                         {game.completed_at ? 'مكتمل' : 'غير مكتمل'}
//                                       </Badge>
//                                     </Table.Td>
//                                     <Table.Td>{game.timing_warning_count}</Table.Td>
//                                   </Table.Tr>
//                                 ))}
//                               </Table.Tbody>
//                             </Table>

//                             {attempt.recordings.length > 0 && (
//                               <Stack gap="xs" mt="md">
//                                 <Group gap="xs">
//                                   <IconMicrophone size={16} />
//                                   <Text fw={600} size="sm">تسجيلات الطفل لهذه المحاولة</Text>
//                                 </Group>
//                                 {attempt.recordings.map(recording => (
//                                   <Group key={recording.id} gap="xs">
//                                     <audio controls src={SkillCardService.mediaUrl(recording.audio_url)} style={{ height: 32 }} />
//                                     <Anchor href={SkillCardService.mediaUrl(recording.audio_url)} target="_blank" size="xs">فتح التسجيل</Anchor>
//                                   </Group>
//                                 ))}
//                               </Stack>
//                             )}
//                           </Accordion.Panel>
//                         </Accordion.Item>
//                       );
//                     })}
//                   </Accordion>
//                 </Accordion.Panel>
//               </Accordion.Item>
//             );
//           })}
//         </Accordion>
//       </Stack>
//     </Container>
//   );
// }

// 22222 الاستجابه علي كل لعبه 
// import { Anchor, Badge, Button, Container, Group, Image, Stack, Table, Text, Title, Accordion, Paper, ThemeIcon, Divider, SimpleGrid } from '@mantine/core';
// import { IconArrowRight, IconCalendar, IconAlertTriangle, IconTrendingUp, IconTrendingDown, IconHourglassHigh, IconMicrophone, IconCards, IconAward } from '@tabler/icons-react';
// import { useQuery } from '@tanstack/react-query';
// import { useNavigate, useParams } from 'react-router-dom';
// import * as SkillCardService from '../services/skillCardService';

// export default function ChildSkillReport() {
//   const { childId } = useParams();
//   const navigate = useNavigate();
//   const reportQuery = useQuery({
//     queryKey: ['child-skill-report', childId],
//     queryFn: () => SkillCardService.getChildReport(Number(childId)),
//   });

//   if (reportQuery.isLoading) return <Text p="xl">جاري التحميل...</Text>;
//   if (reportQuery.error || !reportQuery.data) return <Text c="red" p="xl">تعذر تحميل التقرير.</Text>;
//   const { child, cards } = reportQuery.data;

//   const formatDuration = (seconds: number | null) => {
//     if (seconds === null) return 'قيد التقدم...';
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     if (mins > 0) return `${mins} دقيقة و ${secs} ثانية`;
//     return `${secs} ثانية`;
//   };

//   const renderEnhancementBadge = (enhancement: number | null) => {
//     if (enhancement === null) return <Badge color="blue" variant="light">أول محاولة</Badge>;
//     if (enhancement > 0) return <Badge color="green" variant="filled" leftSection={<IconTrendingUp size={12} />}>+{enhancement}%</Badge>;
//     if (enhancement < 0) return <Badge color="red" variant="filled" leftSection={<IconTrendingDown size={12} />}>{enhancement}%</Badge>;
//     return <Badge color="gray" variant="light">ثابت (0%)</Badge>;
//   };

//   const getResponseBadge = (completed: boolean, timingWarnings: number, bestPerformance: number) => {
//     if (!completed) return <Badge color="red" variant="filled" size="sm">لا يستجيب ❌</Badge>;
//     if (bestPerformance >= 80 && timingWarnings <= 1) return <Badge color="teal" variant="filled" size="sm">يستجيب ✅</Badge>;
//     if (bestPerformance >= 50 || timingWarnings <= 3) return <Badge color="orange" variant="light" size="sm">يستجيب بمساعدة ⚠️</Badge>;
//     return <Badge color="red" variant="filled" size="sm">لا يستجيب ❌</Badge>;
//   };

//   return (
//     <Container size="lg" py="xl">
//       <Group mb="xl">
//         <Button variant="subtle" leftSection={<IconArrowRight size={18} />} onClick={() => navigate('/children')}>رجوع</Button>
//         <div>
//           <Title order={2}>تقرير تنمية المهارات: {child.name}</Title>
//           <Text c="dimmed">{child.type === 'VERBAL' ? 'طفل ناطق' : 'طفل غير ناطق'}</Text>
//         </div>
//       </Group>

//       <Stack>
//         {cards.length === 0 && (
//           <Paper withBorder p="xl" radius="md" style={{ textAlign: 'center' }}>
//             <Text c="dimmed">لم يفتح الطفل أي كروت حتى الآن.</Text>
//           </Paper>
//         )}

//         <Accordion variant="separated">
//           {cards.map(card => {
//             const bestPerformance = card.attempts.length > 0
//               ? Math.max(...card.attempts.map(a => a.performance_percentage))
//               : 0;

//             return (
//               <Accordion.Item key={card.card_id} value={`card-${card.card_id}`}>
//                 <Accordion.Control>
//                   <Group justify="space-between" wrap="nowrap">
//                     <Group gap="md">
//                       <Image src={SkillCardService.mediaUrl(card.image_url)} w={60} h={60} fit="contain" radius="md" />
//                       <div>
//                         <Title order={4}>{card.title_ar}</Title>
//                         <Text size="xs" c="dimmed">{card.description || 'لا يوجد وصف'}</Text>
//                       </div>
//                     </Group>
//                     <Group gap="xs">
//                       <Badge color="indigo" variant="light">{card.attempts.length} محاولات</Badge>
//                       {card.attempts.length > 0 && (
//                         <Badge color="yellow" variant="light" leftSection={<IconAward size={12} />}>
//                           أفضل أداء: {bestPerformance}%
//                         </Badge>
//                       )}
//                     </Group>
//                   </Group>
//                 </Accordion.Control>
//                 <Accordion.Panel>
//                   <Divider mb="md" />

//                   <Accordion variant="contained" defaultValue={`attempt-${card.attempts[0]?.attempt_id}`}>
//                     {card.attempts.map((attempt, index) => {
//                       const attemptNumber = card.attempts.length - index;
//                       return (
//                         <Accordion.Item key={attempt.attempt_id} value={`attempt-${attempt.attempt_id}`}>
//                           <Accordion.Control>
//                             <Group justify="space-between">
//                               <Group gap="sm">
//                                 <ThemeIcon color="teal" variant="light" size="sm">
//                                   <IconCards size={14} />
//                                 </ThemeIcon>
//                                 <Text fw={600}>محاولة #{attemptNumber}</Text>
//                                 <Badge color={attempt.status === 'COMPLETED' ? 'teal' : 'orange'} size="sm">
//                                   {attempt.status === 'COMPLETED' ? 'مكتمل' : 'قيد التنفيذ'}
//                                 </Badge>
//                               </Group>
//                               <Group gap="sm">
//                                 <Text size="xs" c="dimmed" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
//                                   <IconCalendar size={12} />
//                                   {new Date(attempt.opened_at).toLocaleDateString('ar-EG')}
//                                 </Text>
//                                 <Badge color="violet" variant="light">الأداء: {attempt.performance_percentage}%</Badge>
//                                 {renderEnhancementBadge(attempt.performance_enhancement)}
//                               </Group>
//                             </Group>
//                           </Accordion.Control>
//                           <Accordion.Panel>
//                             <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="blue" variant="light"><IconHourglassHigh size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">الوقت المستغرق</Text>
//                                     <Text size="sm" fw={600}>{formatDuration(attempt.duration_seconds)}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="red" variant="light"><IconAlertTriangle size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تنبيهات السرعة</Text>
//                                     <Text size="sm" fw={600}>{attempt.timing_warning_count}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="teal" variant="light"><IconAward size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تاريخ البدء</Text>
//                                     <Text size="sm" fw={600}>{new Date(attempt.opened_at).toLocaleTimeString('ar-EG')}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                             </SimpleGrid>

//                             <Table withTableBorder withColumnBorders mb="md">
//                               <Table.Thead>
//                                 <Table.Tr>
//                                   <Table.Th>اللعبة</Table.Th>
//                                   <Table.Th>التصنيف</Table.Th>
//                                   <Table.Th>الحالة</Table.Th>
//                                   <Table.Th>تنبيهات السرعة</Table.Th>
//                                   <Table.Th>الاستجابة</Table.Th>
//                                 </Table.Tr>
//                               </Table.Thead>
//                               <Table.Tbody>
//                                 {attempt.games.map(game => (
//                                   <Table.Tr key={game.category_id}>
//                                     <Table.Td>{game.game_name}</Table.Td>
//                                     <Table.Td>{game.name}</Table.Td>
//                                     <Table.Td>
//                                       <Badge color={game.completed_at ? 'teal' : 'gray'} variant="light" size="xs">
//                                         {game.completed_at ? 'مكتمل' : 'غير مكتمل'}
//                                       </Badge>
//                                     </Table.Td>
//                                     <Table.Td>{game.timing_warning_count}</Table.Td>
//                                     <Table.Td>
//                                       {getResponseBadge(
//                                         !!game.completed_at,
//                                         game.timing_warning_count,
//                                         bestPerformance
//                                       )}
//                                     </Table.Td>
//                                   </Table.Tr>
//                                 ))}
//                               </Table.Tbody>
//                             </Table>

//                             {attempt.recordings.length > 0 && (
//                               <Stack gap="xs" mt="md">
//                                 <Group gap="xs">
//                                   <IconMicrophone size={16} />
//                                   <Text fw={600} size="sm">تسجيلات الطفل لهذه المحاولة</Text>
//                                 </Group>
//                                 {attempt.recordings.map(recording => (
//                                   <Group key={recording.id} gap="xs">
//                                     <audio controls src={SkillCardService.mediaUrl(recording.audio_url)} style={{ height: 32 }} />
//                                     <Anchor href={SkillCardService.mediaUrl(recording.audio_url)} target="_blank" size="xs">فتح التسجيل</Anchor>
//                                   </Group>
//                                 ))}
//                               </Stack>
//                             )}
//                           </Accordion.Panel>
//                         </Accordion.Item>
//                       );
//                     })}
//                   </Accordion>
//                 </Accordion.Panel>
//               </Accordion.Item>
//             );
//           })}
//         </Accordion>
//       </Stack>
//     </Container>
//   );
// }

// import { Anchor, Badge, Button, Container, Group, Image, Stack, Table, Text, Title, Accordion, Paper, ThemeIcon, Divider, SimpleGrid, RingProgress } from '@mantine/core';
// import { IconArrowRight, IconCalendar, IconAlertTriangle, IconTrendingUp, IconTrendingDown, IconHourglassHigh, IconMicrophone, IconCards, IconAward } from '@tabler/icons-react';
// import { useQuery } from '@tanstack/react-query';
// import { useNavigate, useParams } from 'react-router-dom';
// import * as SkillCardService from '../services/skillCardService';

// export default function ChildSkillReport() {
//   const { childId } = useParams();
//   const navigate = useNavigate();
//   const reportQuery = useQuery({
//     queryKey: ['child-skill-report', childId],
//     queryFn: () => SkillCardService.getChildReport(Number(childId)),
//   });

//   if (reportQuery.isLoading) return <Text p="xl">جاري التحميل...</Text>;
//   if (reportQuery.error || !reportQuery.data) return <Text c="red" p="xl">تعذر تحميل التقرير.</Text>;
//   const { child, cards } = reportQuery.data;

//   const formatDuration = (seconds: number | null) => {
//     if (seconds === null) return 'قيد التقدم...';
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     if (mins > 0) return `${mins} دقيقة و ${secs} ثانية`;
//     return `${secs} ثانية`;
//   };

//   const renderEnhancementBadge = (enhancement: number | null) => {
//     if (enhancement === null) return <Badge color="blue" variant="light">أول محاولة</Badge>;
//     if (enhancement > 0) return <Badge color="green" variant="filled" leftSection={<IconTrendingUp size={12} />}>+{enhancement}%</Badge>;
//     if (enhancement < 0) return <Badge color="red" variant="filled" leftSection={<IconTrendingDown size={12} />}>{enhancement}%</Badge>;
//     return <Badge color="gray" variant="light">ثابت (0%)</Badge>;
//   };

//   // حساب الاستجابة لكل لعبة
//   const getGameResponse = (completed: boolean, timingWarnings: number, bestPerformance: number, totalAttempts: number) => {
//     if (totalAttempts > 7) return { label: 'لا يستجيب ❌', color: 'red' };
//     if (totalAttempts >= 5) return { label: 'يستجيب بمساعدة ⚠️', color: 'orange' };
//     if (!completed || bestPerformance < 50) return { label: 'لا يستجيب ❌', color: 'red' };
//     if (bestPerformance >= 75 && timingWarnings <= 1) return { label: 'يستجيب ✅', color: 'teal' };
//     if (bestPerformance >= 50) return { label: 'يستجيب بصعوبة ⚠️', color: 'orange' };
//     return { label: 'لا يستجيب ❌', color: 'red' };
//   };

//   // حساب الاحصائيات الشهرية
//   const monthlyStats = (() => {
//     const map = new Map<string, { scores: number[] }>();

//     cards.forEach(card => {
//       const totalAttempts = card.attempts.length;
//       const bestPerformance = totalAttempts > 0
//         ? Math.max(...card.attempts.map(a => a.performance_percentage))
//         : 0;

//       card.attempts.forEach(attempt => {
//         const month = new Date(attempt.opened_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' });

//         attempt.games.forEach(game => {
//           if (!map.has(month)) map.set(month, { scores: [] });
//           const response = getGameResponse(!!game.completed_at, game.timing_warning_count, bestPerformance, totalAttempts);
//           const score = response.color === 'teal' ? 100 : response.color === 'orange' ? 50 : 0;
//           map.get(month)!.scores.push(score);
//         });
//       });
//     });

//     return Array.from(map.entries()).map(([month, data]) => {
//       const avg = Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length);
//       return {
//         month,
//         percentage: avg,
//         total: data.scores.length,
//         color: avg >= 75 ? 'teal' : avg >= 50 ? 'orange' : 'red',
//         label: avg >= 75 ? 'يستجيب ✅' : avg >= 50 ? 'يستجيب بصعوبة ⚠️' : 'لا يستجيب ❌'
//       };
//     });
//   })();

//   return (
//     <Container size="lg" py="xl">
//       <Group mb="xl">
//         <Button variant="subtle" leftSection={<IconArrowRight size={18} />} onClick={() => navigate('/children')}>رجوع</Button>
//         <div>
//           <Title order={2}>تقرير تنمية المهارات: {child.name}</Title>
//           <Text c="dimmed">{child.type === 'VERBAL' ? 'طفل ناطق' : 'طفل غير ناطق'}</Text>
//         </div>
//       </Group>

//       {/* الاحصائيات الشهرية */}
//       {monthlyStats.length > 0 && (
//         <Paper withBorder p="md" radius="md" mb="xl">
//           <Text fw={600} mb="md" size="sm">الاستجابة الشهرية</Text>
//           <SimpleGrid cols={{ base: 2, sm: 4 }}>
//             {monthlyStats.map(stat => (
//               <Paper key={stat.month} withBorder p="md" radius="md" style={{ textAlign: 'center' }}>
//                 <RingProgress
//                   size={80}
//                   thickness={8}
//                   sections={[{ value: stat.percentage, color: stat.color }]}
//                   label={<Text size="xs" fw={600} ta="center">{stat.percentage}%</Text>}
//                 />
//                 <Text size="sm" fw={500} mt="xs">{stat.month}</Text>
//                 <Badge color={stat.color} variant="light" size="xs" mt={4}>{stat.label}</Badge>
//                 <Text size="xs" c="dimmed" mt={4}>{stat.total} لعبة</Text>
//               </Paper>
//             ))}
//           </SimpleGrid>
//         </Paper>
//       )}

//       <Stack>
//         {cards.length === 0 && (
//           <Paper withBorder p="xl" radius="md" style={{ textAlign: 'center' }}>
//             <Text c="dimmed">لم يفتح الطفل أي كروت حتى الآن.</Text>
//           </Paper>
//         )}

//         <Accordion variant="separated">
//           {cards.map(card => {
//             const bestPerformance = card.attempts.length > 0
//               ? Math.max(...card.attempts.map(a => a.performance_percentage))
//               : 0;
//             const totalAttempts = card.attempts.length;

//             return (
//               <Accordion.Item key={card.card_id} value={`card-${card.card_id}`}>
//                 <Accordion.Control>
//                   <Group justify="space-between" wrap="nowrap">
//                     <Group gap="md">
//                       <Image src={SkillCardService.mediaUrl(card.image_url)} w={60} h={60} fit="contain" radius="md" />
//                       <div>
//                         <Title order={4}>{card.title_ar}</Title>
//                         <Text size="xs" c="dimmed">{card.description || 'لا يوجد وصف'}</Text>
//                       </div>
//                     </Group>
//                     <Group gap="xs">
//                       <Badge color="indigo" variant="light">{totalAttempts} محاولات</Badge>
//                       {totalAttempts > 0 && (
//                         <Badge color="yellow" variant="light" leftSection={<IconAward size={12} />}>
//                           أفضل أداء: {bestPerformance}%
//                         </Badge>
//                       )}
//                     </Group>
//                   </Group>
//                 </Accordion.Control>
//                 <Accordion.Panel>
//                   <Divider mb="md" />
//                   <Accordion variant="contained" defaultValue={`attempt-${card.attempts[0]?.attempt_id}`}>
//                     {card.attempts.map((attempt, index) => {
//                       const attemptNumber = card.attempts.length - index;
//                       return (
//                         <Accordion.Item key={attempt.attempt_id} value={`attempt-${attempt.attempt_id}`}>
//                           <Accordion.Control>
//                             <Group justify="space-between">
//                               <Group gap="sm">
//                                 <ThemeIcon color="teal" variant="light" size="sm">
//                                   <IconCards size={14} />
//                                 </ThemeIcon>
//                                 <Text fw={600}>محاولة #{attemptNumber}</Text>
//                                 <Badge color={attempt.status === 'COMPLETED' ? 'teal' : 'orange'} size="sm">
//                                   {attempt.status === 'COMPLETED' ? 'مكتمل' : 'قيد التنفيذ'}
//                                 </Badge>
//                               </Group>
//                               <Group gap="sm">
//                                 <Text size="xs" c="dimmed" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
//                                   <IconCalendar size={12} />
//                                   {new Date(attempt.opened_at).toLocaleDateString('ar-EG')}
//                                 </Text>
//                                 <Badge color="violet" variant="light">الأداء: {attempt.performance_percentage}%</Badge>
//                                 {renderEnhancementBadge(attempt.performance_enhancement)}
//                               </Group>
//                             </Group>
//                           </Accordion.Control>
//                           <Accordion.Panel>
//                             <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="blue" variant="light"><IconHourglassHigh size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">الوقت المستغرق</Text>
//                                     <Text size="sm" fw={600}>{formatDuration(attempt.duration_seconds)}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="red" variant="light"><IconAlertTriangle size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تنبيهات السرعة</Text>
//                                     <Text size="sm" fw={600}>{attempt.timing_warning_count}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                               <Paper withBorder p="xs" radius="sm">
//                                 <Group gap="xs">
//                                   <ThemeIcon color="teal" variant="light"><IconAward size={16} /></ThemeIcon>
//                                   <div>
//                                     <Text size="xs" c="dimmed">تاريخ البدء</Text>
//                                     <Text size="sm" fw={600}>{new Date(attempt.opened_at).toLocaleTimeString('ar-EG')}</Text>
//                                   </div>
//                                 </Group>
//                               </Paper>
//                             </SimpleGrid>

//                             <Table withTableBorder withColumnBorders mb="md">
//                               <Table.Thead>
//                                 <Table.Tr>
//                                   <Table.Th>اللعبة</Table.Th>
//                                   <Table.Th>التصنيف</Table.Th>
//                                   <Table.Th>الحالة</Table.Th>
//                                   <Table.Th>تنبيهات السرعة</Table.Th>
//                                   <Table.Th>الاستجابة</Table.Th>
//                                 </Table.Tr>
//                               </Table.Thead>
//                               <Table.Tbody>
//                                 {attempt.games.map(game => {
//                                   const response = getGameResponse(!!game.completed_at, game.timing_warning_count, bestPerformance, totalAttempts);
//                                   return (
//                                     <Table.Tr key={game.category_id}>
//                                       <Table.Td>{game.game_name}</Table.Td>
//                                       <Table.Td>{game.name}</Table.Td>
//                                       <Table.Td>
//                                         <Badge color={game.completed_at ? 'teal' : 'gray'} variant="light" size="xs">
//                                           {game.completed_at ? 'مكتمل' : 'غير مكتمل'}
//                                         </Badge>
//                                       </Table.Td>
//                                       <Table.Td>{game.timing_warning_count}</Table.Td>
//                                       <Table.Td>
//                                         <Badge color={response.color} variant="filled" size="sm">{response.label}</Badge>
//                                       </Table.Td>
//                                     </Table.Tr>
//                                   );
//                                 })}
//                               </Table.Tbody>
//                             </Table>

//                             {attempt.recordings.length > 0 && (
//                               <Stack gap="xs" mt="md">
//                                 <Group gap="xs">
//                                   <IconMicrophone size={16} />
//                                   <Text fw={600} size="sm">تسجيلات الطفل لهذه المحاولة</Text>
//                                 </Group>
//                                 {attempt.recordings.map(recording => (
//                                   <Group key={recording.id} gap="xs">
//                                     <audio controls src={SkillCardService.mediaUrl(recording.audio_url)} style={{ height: 32 }} />
//                                     <Anchor href={SkillCardService.mediaUrl(recording.audio_url)} target="_blank" size="xs">فتح التسجيل</Anchor>
//                                   </Group>
//                                 ))}
//                               </Stack>
//                             )}
//                           </Accordion.Panel>
//                         </Accordion.Item>
//                       );
//                     })}
//                   </Accordion>
//                 </Accordion.Panel>
//               </Accordion.Item>
//             );
//           })}
//         </Accordion>
//       </Stack>
//     </Container>
//   );
// }


// 3
import { Anchor, Badge, Button, Container, Group, Image, Stack, Table, Text, Title, Accordion, Paper, ThemeIcon, Divider, SimpleGrid, RingProgress } from '@mantine/core';
import { IconArrowRight, IconCalendar, IconAlertTriangle, IconTrendingUp, IconTrendingDown, IconHourglassHigh, IconMicrophone, IconCards, IconAward } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import * as SkillCardService from '../services/skillCardService';

export default function ChildSkillReport() {
  const { childId } = useParams();
  const navigate = useNavigate();
  const reportQuery = useQuery({
    queryKey: ['child-skill-report', childId],
    queryFn: () => SkillCardService.getChildReport(Number(childId)),
  });

  if (reportQuery.isLoading) return <Text p="xl">جاري التحميل...</Text>;
  if (reportQuery.error || !reportQuery.data) return <Text c="red" p="xl">تعذر تحميل التقرير.</Text>;
  const { child, cards } = reportQuery.data;

  const formatDuration = (seconds: number | null) => {
    if (seconds === null) return 'قيد التقدم...';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) return `${mins} دقيقة و ${secs} ثانية`;
    return `${secs} ثانية`;
  };

  const renderEnhancementBadge = (enhancement: number | null) => {
    if (enhancement === null) return <Badge color="blue" variant="light">أول محاولة</Badge>;
    if (enhancement > 0) return <Badge color="green" variant="filled" leftSection={<IconTrendingUp size={12} />}>+{enhancement}%</Badge>;
    if (enhancement < 0) return <Badge color="red" variant="filled" leftSection={<IconTrendingDown size={12} />}>{enhancement}%</Badge>;
    return <Badge color="gray" variant="light">ثابت (0%)</Badge>;
  };

  const getGameResponse = (completed: boolean, timingWarnings: number, bestPerformance: number, totalAttempts: number) => {
    if (totalAttempts > 7) return { label: 'لا يستجيب ❌', color: 'red' };
    if (totalAttempts >= 5) return { label: 'يستجيب بمساعدة ⚠️', color: 'orange' };
    if (!completed || bestPerformance < 50) return { label: 'لا يستجيب ❌', color: 'red' };
    if (bestPerformance >= 75 && timingWarnings <= 1) return { label: 'يستجيب ✅', color: 'teal' };
    if (bestPerformance >= 50) return { label: 'يستجيب بصعوبة ⚠️', color: 'orange' };
    return { label: 'لا يستجيب ❌', color: 'red' };
  };

  // حساب استجابة التصنيف كله بناءً على كل الألعاب جوفه
  const getCategoryResponse = (games: typeof cards[0]['attempts'][0]['games'], bestPerformance: number, totalAttempts: number) => {
    const responses = games.map(game =>
      getGameResponse(!!game.completed_at, game.timing_warning_count, bestPerformance, totalAttempts)
    );
    const hasRespond = responses.some(r => r.color === 'teal');
    const hasHard = responses.some(r => r.color === 'orange');
    if (hasRespond && !hasHard) return { label: 'يستجيب ✅', color: 'teal' };
    if (hasRespond || hasHard) return { label: 'يستجيب بصعوبة ⚠️', color: 'orange' };
    return { label: 'لا يستجيب ❌', color: 'red' };
  };

  const monthlyStats = (() => {
    const map = new Map<string, { scores: number[] }>();
    cards.forEach(card => {
      const totalAttempts = card.attempts.length;
      const bestPerformance = totalAttempts > 0
        ? Math.max(...card.attempts.map(a => a.performance_percentage))
        : 0;
      card.attempts.forEach(attempt => {
        const month = new Date(attempt.opened_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' });

        // نجمع الألعاب بالتصنيف
        const categoryMap = new Map<string, typeof attempt.games>();
        attempt.games.forEach(game => {
          const key = game.game_name;
          if (!categoryMap.has(key)) categoryMap.set(key, []);
          categoryMap.get(key)!.push(game);
        });

        categoryMap.forEach(games => {
          if (!map.has(month)) map.set(month, { scores: [] });
          const response = getCategoryResponse(games, bestPerformance, totalAttempts);
          const score = response.color === 'teal' ? 100 : response.color === 'orange' ? 50 : 0;
          map.get(month)!.scores.push(score);
        });
      });
    });

    return Array.from(map.entries()).map(([month, data]) => {
      const avg = Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length);
      return {
        month,
        percentage: avg,
        total: data.scores.length,
        color: avg >= 75 ? 'teal' : avg >= 50 ? 'orange' : 'red',
        label: avg >= 75 ? 'يستجيب ✅' : avg >= 50 ? 'يستجيب بصعوبة ⚠️' : 'لا يستجيب ❌'
      };
    });
  })();

  return (
    <Container size="lg" py="xl">
      <Group mb="xl">
        <Button variant="subtle" leftSection={<IconArrowRight size={18} />} onClick={() => navigate('/children')}>رجوع</Button>
        <div>
          <Title order={2}>تقرير تنمية المهارات: {child.name}</Title>
          <Text c="dimmed">{child.type === 'VERBAL' ? 'طفل ناطق' : 'طفل غير ناطق'}</Text>
        </div>
      </Group>

      {monthlyStats.length > 0 && (
        <Paper withBorder p="md" radius="md" mb="xl">
          <Text fw={600} mb="md" size="sm">الاستجابة الشهرية</Text>
          <SimpleGrid cols={{ base: 2, sm: 4 }}>
            {monthlyStats.map(stat => (
              <Paper key={stat.month} withBorder p="md" radius="md" style={{ textAlign: 'center' }}>
                <RingProgress
                  size={80}
                  thickness={8}
                  sections={[{ value: stat.percentage, color: stat.color }]}
                  label={<Text size="xs" fw={600} ta="center">{stat.percentage}%</Text>}
                />
                <Text size="sm" fw={500} mt="xs">{stat.month}</Text>
                <Badge color={stat.color} variant="light" size="xs" mt={4}>{stat.label}</Badge>
                <Text size="xs" c="dimmed" mt={4}>{stat.total} تصنيف</Text>
              </Paper>
            ))}
          </SimpleGrid>
        </Paper>
      )}

      <Stack>
        {cards.length === 0 && (
          <Paper withBorder p="xl" radius="md" style={{ textAlign: 'center' }}>
            <Text c="dimmed">لم يفتح الطفل أي كروت حتى الآن.</Text>
          </Paper>
        )}

        <Accordion variant="separated">
          {cards.map(card => {
            const bestPerformance = card.attempts.length > 0
              ? Math.max(...card.attempts.map(a => a.performance_percentage))
              : 0;
            const totalAttempts = card.attempts.length;

            return (
              <Accordion.Item key={card.card_id} value={`card-${card.card_id}`}>
                <Accordion.Control>
                  <Group justify="space-between" wrap="nowrap">
                    <Group gap="md">
                      <Image src={SkillCardService.mediaUrl(card.image_url)} w={60} h={60} fit="contain" radius="md" />
                      <div>
                        <Title order={4}>{card.title_ar}</Title>
                        <Text size="xs" c="dimmed">{card.description || 'لا يوجد وصف'}</Text>
                      </div>
                    </Group>
                    <Group gap="xs">
                      <Badge color="indigo" variant="light">{totalAttempts} محاولات</Badge>
                      {totalAttempts > 0 && (
                        <Badge color="yellow" variant="light" leftSection={<IconAward size={12} />}>
                          أفضل أداء: {bestPerformance}%
                        </Badge>
                      )}
                    </Group>
                  </Group>
                </Accordion.Control>
                <Accordion.Panel>
                  <Divider mb="md" />
                  <Accordion variant="contained" defaultValue={`attempt-${card.attempts[0]?.attempt_id}`}>
                    {card.attempts.map((attempt, index) => {
                      const attemptNumber = card.attempts.length - index;

                      // تجميع الألعاب بالتصنيف
                      const categoryMap = new Map<string, typeof attempt.games>();
                      attempt.games.forEach(game => {
                        if (!categoryMap.has(game.game_name)) categoryMap.set(game.game_name, []);
                        categoryMap.get(game.game_name)!.push(game);
                      });

                      return (
                        <Accordion.Item key={attempt.attempt_id} value={`attempt-${attempt.attempt_id}`}>
                          <Accordion.Control>
                            <Group justify="space-between">
                              <Group gap="sm">
                                <ThemeIcon color="teal" variant="light" size="sm">
                                  <IconCards size={14} />
                                </ThemeIcon>
                                <Text fw={600}>محاولة #{attemptNumber}</Text>
                                <Badge color={attempt.status === 'COMPLETED' ? 'teal' : 'orange'} size="sm">
                                  {attempt.status === 'COMPLETED' ? 'مكتمل' : 'قيد التنفيذ'}
                                </Badge>
                              </Group>
                              <Group gap="sm">
                                <Text size="xs" c="dimmed" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <IconCalendar size={12} />
                                  {new Date(attempt.opened_at).toLocaleDateString('ar-EG')}
                                </Text>
                                <Badge color="violet" variant="light">الأداء: {attempt.performance_percentage}%</Badge>
                                {renderEnhancementBadge(attempt.performance_enhancement)}
                              </Group>
                            </Group>
                          </Accordion.Control>
                          <Accordion.Panel>
                            <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
                              <Paper withBorder p="xs" radius="sm">
                                <Group gap="xs">
                                  <ThemeIcon color="blue" variant="light"><IconHourglassHigh size={16} /></ThemeIcon>
                                  <div>
                                    <Text size="xs" c="dimmed">الوقت المستغرق</Text>
                                    <Text size="sm" fw={600}>{formatDuration(attempt.duration_seconds)}</Text>
                                  </div>
                                </Group>
                              </Paper>
                              <Paper withBorder p="xs" radius="sm">
                                <Group gap="xs">
                                  <ThemeIcon color="red" variant="light"><IconAlertTriangle size={16} /></ThemeIcon>
                                  <div>
                                    <Text size="xs" c="dimmed">تنبيهات السرعة</Text>
                                    <Text size="sm" fw={600}>{attempt.timing_warning_count}</Text>
                                  </div>
                                </Group>
                              </Paper>
                              <Paper withBorder p="xs" radius="sm">
                                <Group gap="xs">
                                  <ThemeIcon color="teal" variant="light"><IconAward size={16} /></ThemeIcon>
                                  <div>
                                    <Text size="xs" c="dimmed">تاريخ البدء</Text>
                                    <Text size="sm" fw={600}>{new Date(attempt.opened_at).toLocaleTimeString('ar-EG')}</Text>
                                  </div>
                                </Group>
                              </Paper>
                            </SimpleGrid>

                            {/* الجدول مقسم بالتصنيف */}
                            {Array.from(categoryMap.entries()).map(([categoryName, games]) => {
                              const categoryResponse = getCategoryResponse(games, bestPerformance, totalAttempts);
                              return (
                                <Paper key={categoryName} withBorder radius="sm" mb="sm">
                                  <Group justify="space-between" p="xs" style={{ borderBottom: '1px solid #eee' }}>
                                    <Text fw={600} size="sm">{categoryName}</Text>
                                    <Badge color={categoryResponse.color} variant="filled" size="sm">
                                      {categoryResponse.label}
                                    </Badge>
                                  </Group>
                                  <Table withColumnBorders>
                                    <Table.Thead>
                                      <Table.Tr>
                                        <Table.Th>التصنيف</Table.Th>
                                        <Table.Th>الحالة</Table.Th>
                                        <Table.Th>تنبيهات السرعة</Table.Th>
                                      </Table.Tr>
                                    </Table.Thead>
                                    <Table.Tbody>
                                      {games.map(game => (
                                        <Table.Tr key={game.category_id}>
                                          <Table.Td>{game.name}</Table.Td>
                                          <Table.Td>
                                            <Badge color={game.completed_at ? 'teal' : 'gray'} variant="light" size="xs">
                                              {game.completed_at ? 'مكتمل' : 'غير مكتمل'}
                                            </Badge>
                                          </Table.Td>
                                          <Table.Td>{game.timing_warning_count}</Table.Td>
                                        </Table.Tr>
                                      ))}
                                    </Table.Tbody>
                                  </Table>
                                </Paper>
                              );
                            })}

                            {attempt.recordings.length > 0 && (
                              <Stack gap="xs" mt="md">
                                <Group gap="xs">
                                  <IconMicrophone size={16} />
                                  <Text fw={600} size="sm">تسجيلات الطفل لهذه المحاولة</Text>
                                </Group>
                                {attempt.recordings.map(recording => (
                                  <Group key={recording.id} gap="xs">
                                    <audio controls src={SkillCardService.mediaUrl(recording.audio_url)} style={{ height: 32 }} />
                                    <Anchor href={SkillCardService.mediaUrl(recording.audio_url)} target="_blank" size="xs">فتح التسجيل</Anchor>
                                  </Group>
                                ))}
                              </Stack>
                            )}
                          </Accordion.Panel>
                        </Accordion.Item>
                      );
                    })}
                  </Accordion>
                </Accordion.Panel>
              </Accordion.Item>
            );
          })}
        </Accordion>
      </Stack>
    </Container>
  );
}