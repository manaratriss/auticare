import { ActionIcon, Badge, Button, Group, NumberInput, Paper, Select, Table, Tabs, Text, TextInput, Title, Modal, FileButton } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconTrash, IconEdit } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import * as AdminService from '../services/adminService';

// --- Components ---

// ... imports ...

function QuestionsTab() {
    const [activeSubscale, setActiveSubscale] = useState<string | null>(null);
    const [subscaleModalOpen, setSubscaleModalOpen] = useState(false);
    const [editingSubscale, setEditingSubscale] = useState<any>(null);
    const [questionModalOpen, setQuestionModalOpen] = useState(false);


    const queryClient = useQueryClient();

    const { data: subscales } = useQuery({ queryKey: ['subscales'], queryFn: AdminService.getSubscales });
    const { data: questions } = useQuery({
        queryKey: ['questions', activeSubscale],
        queryFn: () => activeSubscale ? AdminService.getQuestions(Number(activeSubscale)) : Promise.resolve([]),
        enabled: !!activeSubscale
    });

    // --- Subscale Mutations ---
    const createSubscale = useMutation({
        mutationFn: (vals: any) => AdminService.createSubscale(vals),
        onSuccess: () => {
            notifications.show({ message: 'تم إنشاء التصنيف الفرعي', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['subscales'] });
            setSubscaleModalOpen(false);
            subscaleForm.reset();
        }
    });

    const updateSubscale = useMutation({
        mutationFn: (vals: any) => AdminService.updateSubscale(vals.id, vals),
        onSuccess: () => {
            notifications.show({ message: 'تم تحديث التصنيف الفرعي', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['subscales'] });
            setSubscaleModalOpen(false);
            setEditingSubscale(null);
            subscaleForm.reset();
        }
    });

    const deleteSubscale = useMutation({
        mutationFn: (id: number) => AdminService.deleteSubscale(id),
        onSuccess: () => {
            notifications.show({ message: 'تم حذف التصنيف الفرعي', color: 'red' });
            queryClient.invalidateQueries({ queryKey: ['subscales'] });
            if (activeSubscale == String(editingSubscale?.id)) setActiveSubscale(null);
        }
    });

    // --- Question Mutations ---
    const createQ = useMutation({
        mutationFn: (vals: { text: string, order: number }) => AdminService.createQuestion(Number(activeSubscale), vals.text, vals.order),
        onSuccess: () => {
            notifications.show({ message: 'تم إضافة السؤال', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['questions', activeSubscale] });
            qForm.reset();
        }
    });

    const updateQ = useMutation({
        mutationFn: (vals: any) => AdminService.updateQuestion(vals.id, { textAr: vals.text, sortOrder: vals.order }),
        onSuccess: () => {
            notifications.show({ message: 'تم تحديث السؤال', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['questions', activeSubscale] });
            setQuestionModalOpen(false);
        }
    });

    const deleteQ = useMutation({
        mutationFn: (id: number) => AdminService.deleteQuestion(id),
        onSuccess: () => {
            notifications.show({ message: 'تم حذف السؤال', color: 'red' });
            queryClient.invalidateQueries({ queryKey: ['questions', activeSubscale] });
        }
    });

    const importMutation = useMutation({
        mutationFn: (file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            return AdminService.importQuestions(formData);
        },
        onSuccess: (data: any) => {
            notifications.show({ message: data.message || 'تم استيراد الأسئلة بنجاح', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['subscales'] });
            queryClient.invalidateQueries({ queryKey: ['questions'] });
        },
        onError: (error: any) => {
            notifications.show({ message: error.response?.data?.message || 'فشل الاستيراد', color: 'red' });
        }
    });


    const subscaleForm = useForm({
        initialValues: { titleAr: '', titleEn: '', childType: 'VERBAL' }
    });

    const qForm = useForm({ initialValues: { text: '', order: 0 } });
    const editQForm = useForm({ initialValues: { id: 0, text: '', order: 0 } });

    const openSubscaleModal = (subscale?: any) => {
        if (subscale) {
            setEditingSubscale(subscale);
            subscaleForm.setValues({ titleAr: subscale.title_ar, titleEn: subscale.title_en, childType: subscale.child_type });
        } else {
            setEditingSubscale(null);
            subscaleForm.reset();
        }
        setSubscaleModalOpen(true);
    };

    const openQuestionModal = (q: any) => {
        editQForm.setValues({ id: q.id, text: q.text_ar, order: q.sort_order });
        setQuestionModalOpen(true);
    };

    if (!subscales) return <Text>جاري تحميل التصنيفات...</Text>;

    return (
        <Group align="flex-start">
            <Paper withBorder w={300}>
                <Group justify="space-between" p="xs" bg="gray.1">
                    <Title order={5}>التصنيفات الفرعية</Title>
                    <Group gap={5}>
                        <FileButton onChange={(payload) => payload && importMutation.mutate(payload)} accept=".xlsx,.xls,.csv">
                            {(props) => <Button {...props} size="compact-xs" variant="light" loading={importMutation.isPending}>استيراد</Button>}
                        </FileButton>
                        <ActionIcon variant="subtle" onClick={() => openSubscaleModal()}><IconPlus size={18} /></ActionIcon>
                    </Group>
                </Group>
                {subscales.map((s: any) => (
                    <div
                        key={s.id}
                        style={{ padding: '10px', cursor: 'pointer', background: activeSubscale == s.id ? '#e7f5ff' : 'transparent', borderBottom: '1px solid #eee' }}
                        onClick={() => setActiveSubscale(s.id)}
                    >
                        <Group justify="space-between">
                            <div>
                                <Text fw={500}>{s.title_ar}</Text>
                                <Group gap={5}><Badge size="xs" color={s.child_type === 'VERBAL' ? 'blue' : s.child_type === 'NON_VERBAL' ? 'orange' : 'teal'}>{s.child_type === 'VERBAL' ? 'لفظي' : s.child_type === 'NON_VERBAL' ? 'غير لفظي' : 'كلاهما'}</Badge></Group>
                            </div>
                            <Group gap={4}>
                                <ActionIcon onClick={(e) => { e.stopPropagation(); openSubscaleModal(s); }} size="sm" variant="subtle"><IconEdit size={14} /></ActionIcon>
                                <ActionIcon color="red" onClick={(e) => { e.stopPropagation(); if (confirm('هل أنت متأكد من حذف هذا التصنيف؟')) deleteSubscale.mutate(s.id); }} size="sm" variant="subtle"><IconTrash size={14} /></ActionIcon>
                            </Group>
                        </Group>
                    </div>
                ))}
            </Paper>

            <Paper withBorder style={{ flex: 1 }} p="md">
                {activeSubscale ? (
                    <>
                        <Title order={4} mb="md">الأسئلة</Title>
                        <Table striped highlightOnHover>
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th>الترتيب</Table.Th>
                                    <Table.Th>نص السؤال (عربي)</Table.Th>
                                    <Table.Th>الإجراءات</Table.Th>
                                </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                                {questions?.map((q: any) => (
                                    <Table.Tr key={q.id}>
                                        <Table.Td>{q.sort_order}</Table.Td>
                                        <Table.Td>{q.text_ar}</Table.Td>
                                        <Table.Td>
                                            <Group gap={4}>
                                                <ActionIcon variant="light" color="blue" onClick={() => openQuestionModal(q)}>
                                                    <IconEdit size={16} />
                                                </ActionIcon>
                                                <ActionIcon variant="light" color="red" onClick={() => {
                                                    if (confirm('هل أنت متأكد من حذف السؤال؟')) deleteQ.mutate(q.id);
                                                }}>
                                                    <IconTrash size={16} />
                                                </ActionIcon>
                                            </Group>
                                        </Table.Td>
                                    </Table.Tr>
                                ))}
                            </Table.Tbody>
                        </Table>

                        <Group align="flex-end" mt="md">
                            <TextInput label="سؤال جديد (عربي)" style={{ flex: 1 }} {...qForm.getInputProps('text')} />
                            <NumberInput label="الترتيب" w={80} {...qForm.getInputProps('order')} />
                            <Button onClick={() => qForm.onSubmit((v) => createQ.mutate(v))()} loading={createQ.isPending}>إضافة</Button>
                        </Group>
                    </>
                ) : <Text c="dimmed">اختر تصنيفًا فرعيًا لعرض الأسئلة.</Text>}
            </Paper>

            {/* Subscale Modal */}
            <Modal opened={subscaleModalOpen} onClose={() => setSubscaleModalOpen(false)} title={editingSubscale ? "تعديل تصنيف فرعي" : "تصنيف فرعي جديد"}>
                <TextInput label="العنوان (عربي)" {...subscaleForm.getInputProps('titleAr')} mb="sm" />
                <TextInput label="العنوان (إنجليزي)" {...subscaleForm.getInputProps('titleEn')} mb="sm" />
                <Select
                    label="نوع الطفل"
                    data={[{ value: 'VERBAL', label: 'لفظي' }, { value: 'NON_VERBAL', label: 'غير لفظي' }, { value: 'BOTH', label: 'كلاهما' }]}
                    {...subscaleForm.getInputProps('childType')}
                    mb="md"
                />
                <Button fullWidth onClick={() => {
                    if (editingSubscale) updateSubscale.mutate({ ...subscaleForm.values, id: editingSubscale.id });
                    else createSubscale.mutate(subscaleForm.values);
                }}>{editingSubscale ? "تحديث" : "إنشاء"}</Button>
            </Modal>

            {/* Question Edit Modal */}
            <Modal opened={questionModalOpen} onClose={() => setQuestionModalOpen(false)} title="تعديل السؤال">
                <TextInput label="نص السؤال (عربي)" {...editQForm.getInputProps('text')} mb="sm" />
                <NumberInput label="الترتيب" {...editQForm.getInputProps('order')} mb="md" />
                <Button fullWidth onClick={() => updateQ.mutate(editQForm.values)}>تحديث السؤال</Button>
            </Modal>
        </Group>
    );
}

function ConversionsTab({ versionId }: { versionId: number }) {
    const [subscaleId, setSubscaleId] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const queryClient = useQueryClient();

    const { data: subscales } = useQuery({ queryKey: ['subscales'], queryFn: AdminService.getSubscales });

    const { data: conversions } = useQuery({
        queryKey: ['conversions', versionId],
        queryFn: () => AdminService.getScoringConversions(versionId)
    });

    const createMutation = useMutation({
        mutationFn: (vals: any) => AdminService.createScoringConversion({ ...vals, versionId, subscaleId: Number(subscaleId) }),
        onSuccess: () => {
            notifications.show({ message: 'تم إضافة القاعدة', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['conversions', versionId] });
            form.reset();
        }
    });

    const updateMutation = useMutation({
        mutationFn: (vals: any) => AdminService.updateScoringConversion(vals.id, vals),
        onSuccess: () => {
            notifications.show({ message: 'تم تحديث القاعدة', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['conversions', versionId] });
            setModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => AdminService.deleteScoringConversion(id),
        onSuccess: () => {
            notifications.show({ message: 'تم حذف القاعدة', color: 'red' });
            queryClient.invalidateQueries({ queryKey: ['conversions', versionId] });
        }
    });

    const form = useForm({
        initialValues: { rawMin: 0, rawMax: 0, weightedScore: 0 },
    });

    const editForm = useForm({
        initialValues: { id: 0, rawMin: 0, rawMax: 0, weightedScore: 0 },
    });

    const openEditModal = (rule: any) => {
        editForm.setValues({ id: rule.id, rawMin: rule.raw_min, rawMax: rule.raw_max, weightedScore: rule.weighted_score });
        setModalOpen(true);
    };

    const filteredRules = conversions?.filter((c: any) => c.subscale_id == subscaleId)?.sort((a: any, b: any) => a.raw_min - b.raw_min);

    if (!subscales) return <Text>جاري التحميل...</Text>;

    return (
        <Group align="flex-start">
            <Paper withBorder w={300}>
                <Title order={5} p="xs" bg="gray.1">التصنيفات الفرعية</Title>
                {subscales.map((s: any) => (
                    <div
                        key={s.id}
                        style={{ padding: '10px', cursor: 'pointer', background: subscaleId == s.id ? '#e7f5ff' : 'transparent', borderBottom: '1px solid #eee' }}
                        onClick={() => setSubscaleId(s.id)}
                    >
                        <Text fw={500}>{s.title_ar}</Text>
                        <Badge size="xs">{s.child_type === 'VERBAL' ? 'لفظي' : s.child_type === 'NON_VERBAL' ? 'غير لفظي' : 'كلاهما'}</Badge>
                    </div>
                ))}
            </Paper>

            <Paper withBorder style={{ flex: 1 }} p="md">
                {subscaleId ? (
                    <>
                        <Title order={4} mb="md">قواعد التصحيح (خام {"->"} موزون)</Title>
                        <Table striped highlightOnHover withTableBorder>
                            <Table.Thead>
                                <Table.Tr>
                                    <Table.Th>نطاق الدرجة الخام</Table.Th>
                                    <Table.Th>الدرجة الموزونة</Table.Th>
                                    <Table.Th>الإجراءات</Table.Th>
                                </Table.Tr>
                            </Table.Thead>
                            <Table.Tbody>
                                {filteredRules?.map((r: any) => (
                                    <Table.Tr key={r.id}>
                                        <Table.Td>{r.raw_min} - {r.raw_max}</Table.Td>
                                        <Table.Td fw={700}>{r.weighted_score}</Table.Td>
                                        <Table.Td>
                                            <Group gap={4}>
                                                <ActionIcon variant="light" color="blue" onClick={() => openEditModal(r)}>
                                                    <IconEdit size={16} />
                                                </ActionIcon>
                                                <ActionIcon variant="light" color="red" onClick={() => {
                                                    if (confirm('هل أنت متأكد من حذف القاعدة؟')) deleteMutation.mutate(r.id);
                                                }}>
                                                    <IconTrash size={16} />
                                                </ActionIcon>
                                            </Group>
                                        </Table.Td>
                                    </Table.Tr>
                                ))}
                            </Table.Tbody>
                        </Table>

                        <Group align="flex-end" mt="md" grow>
                            <NumberInput label="الحد الأدنى الخام" {...form.getInputProps('rawMin')} />
                            <NumberInput label="الحد الأقصى الخام" {...form.getInputProps('rawMax')} />
                            <NumberInput label="الدرجة الموزونة" {...form.getInputProps('weightedScore')} />
                            <Button onClick={() => form.onSubmit((v) => createMutation.mutate(v))()} loading={createMutation.isPending}>إضافة قاعدة</Button>
                        </Group>
                    </>
                ) : <Text c="dimmed">اختر تصنيفًا لعرض القواعد.</Text>}
            </Paper>

            <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="تعديل قاعدة التصحيح">
                <NumberInput label="الحد الأدنى الخام" {...editForm.getInputProps('rawMin')} mb="sm" />
                <NumberInput label="الحد الأقصى الخام" {...editForm.getInputProps('rawMax')} mb="sm" />
                <NumberInput label="الدرجة الموزونة" {...editForm.getInputProps('weightedScore')} mb="md" />
                <Button fullWidth onClick={() => updateMutation.mutate(editForm.values)}>تحديث القاعدة</Button>
            </Modal>
        </Group>
    );
}

function AutismIndexTab({ versionId }: { versionId: number }) {
    const [childType, setChildType] = useState<'VERBAL' | 'NON_VERBAL'>('VERBAL');
    const queryClient = useQueryClient();

    const { data: mappings, isLoading } = useQuery({
        queryKey: ['autism-index', versionId, childType],
        queryFn: () => AdminService.getAutismIndexMappings(versionId, childType)
    });

    const importMutation = useMutation({
        mutationFn: (mappings: any[]) => AdminService.createAutismIndexMappings(mappings),
        onSuccess: () => {
            notifications.show({ message: 'تم استيراد البيانات بنجاح', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['autism-index', versionId] });
        },
        onError: () => {
            notifications.show({ message: 'فشل الاستيراد', color: 'red' });
        }
    });

    const updateMutation = useMutation({
        mutationFn: (vals: any) => AdminService.updateAutismIndexMapping(vals.id, vals),
        onSuccess: () => {
            notifications.show({ message: 'تم التحديث بنجاح', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['autism-index', versionId] });
            setModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => AdminService.deleteAutismIndexMapping(id),
        onSuccess: () => {
            notifications.show({ message: 'تم الحذف بنجاح', color: 'red' });
            queryClient.invalidateQueries({ queryKey: ['autism-index', versionId] });
        }
    });

    const handleFileUpload = async (file: File | null) => {
        if (!file) return;

        // Parse CSV/Excel using a library or simple CSV parse for now if assume CSV
        // Since we don't have xlsx installed in frontend context shown, let's assume specific format or add library?
        // Actually earlier we used xlsx in backend. Frontend might not have it.
        // Let's assume CSV for simplicity or just try to parse.
        // Or better, send file to backend? 
        // Plan said "Upload Mapping CSV". Backend controller `createAutismIndexMappings` expects JSON array.
        // So I should parse here.
        // I'll implement a simple CSV parser for `Total Score, Autism Index`.

        const text = await file.text();
        const lines = text.split('\n');
        const newMappings = [];

        // Skip header if present (simple check if first char is number)
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const parts = line.split(',');
            if (parts.length >= 2) {
                const score = parseFloat(parts[0]);
                const index = parseFloat(parts[1]);
                if (!isNaN(score) && !isNaN(index)) {
                    newMappings.push({
                        version_id: versionId,
                        child_type: childType,
                        total_weighted_score: score,
                        autism_index: index
                    });
                }
            }
        }

        if (newMappings.length > 0) {
            importMutation.mutate(newMappings);
        } else {
            notifications.show({ message: 'لم يتم العثور على بيانات صالحة في الملف', color: 'yellow' });
        }
    };

    // Manual Entry Form
    const form = useForm({
        initialValues: { totalScore: 0, autismIndex: 0 },
        validate: {
            totalScore: (value) => (value < 0 ? 'يجب أن تكون الدرجة موجبة' : null),
            autismIndex: (value) => (value < 0 ? 'يجب أن يكون المؤشر موجبًا' : null),
        },
    });

    const handleManualSubmit = (values: { totalScore: number, autismIndex: number }) => {
        importMutation.mutate([{
            version_id: versionId,
            child_type: childType,
            total_weighted_score: values.totalScore,
            autism_index: values.autismIndex
        }]);
        form.reset();
    };

    const [modalOpen, setModalOpen] = useState(false);
    const editForm = useForm({
        initialValues: { id: 0, totalScore: 0, autismIndex: 0 },
        validate: {
            totalScore: (value) => (value < 0 ? 'يجب أن تكون الدرجة موجبة' : null),
            autismIndex: (value) => (value < 0 ? 'يجب أن يكون المؤشر موجبًا' : null),
        },
    });

    const openEditModal = (mapping: any) => {
        editForm.setValues({
            id: mapping.id,
            totalScore: mapping.total_weighted_score,
            autismIndex: mapping.autism_index
        });
        setModalOpen(true);
    };

    return (
        <Group align="flex-start">
            <Paper withBorder w={250} p="md">
                <Title order={5} mb="md">نوع الطفل</Title>
                <div
                    style={{ padding: '10px', cursor: 'pointer', background: childType === 'VERBAL' ? '#e7f5ff' : 'transparent', borderRadius: '4px' }}
                    onClick={() => setChildType('VERBAL')}
                >
                    <Text fw={500}>طفل ناطق (Verbal)</Text>
                </div>
                <div
                    style={{ padding: '10px', cursor: 'pointer', background: childType === 'NON_VERBAL' ? '#e7f5ff' : 'transparent', borderRadius: '4px' }}
                    onClick={() => setChildType('NON_VERBAL')}
                >
                    <Text fw={500}>طفل غير ناطق (Non-Verbal)</Text>
                </div>
            </Paper>

            <Paper withBorder style={{ flex: 1 }} p="md">
                <Group justify="space-between" mb="md">
                    <Title order={4}>تعيين مؤشر التوحد (الدرجة الموزونة {"->"} المؤشر)</Title>
                    <FileButton onChange={handleFileUpload} accept=".csv">
                        {(props) => <Button {...props} loading={importMutation.isPending}>استيراد CSV</Button>}
                    </FileButton>
                </Group>

                <Text size="sm" c="dimmed" mb="md">
                    يجب أن يكون ملف CSV بالتنسيق: <code>Weighted Score, Autism Index</code> (بدون ترويسة أو معها إذا كانت نصية سيتم تجاهلها إذا لم تكن أرقاماً).
                </Text>

                <Table striped highlightOnHover withTableBorder>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>الدرجة الموزونة الكلية</Table.Th>
                            <Table.Th>مؤشر التوحد</Table.Th>
                            <Table.Th>الإجراءات</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {isLoading ? <Table.Tr><Table.Td colSpan={2}>جاري التحميل...</Table.Td></Table.Tr> :
                            mappings?.map((m: any) => (
                                <Table.Tr key={m.id}>
                                    <Table.Td>{m.total_weighted_score}</Table.Td>
                                    <Table.Td>{m.autism_index}</Table.Td>
                                    <Table.Td>
                                        <Group gap={4}>
                                            <ActionIcon variant="light" color="blue" onClick={() => openEditModal(m)}>
                                                <IconEdit size={16} />
                                            </ActionIcon>
                                            <ActionIcon variant="light" color="red" onClick={() => {
                                                if (confirm('هل أنت متأكد من حذف هذا التعيين؟')) deleteMutation.mutate(m.id);
                                            }}>
                                                <IconTrash size={16} />
                                            </ActionIcon>
                                        </Group>
                                    </Table.Td>
                                </Table.Tr>
                            ))
                        }
                    </Table.Tbody>
                </Table>

                <Group align="flex-end" mt="md" grow>
                    <NumberInput label="الدرجة الموزونة الكلية" {...form.getInputProps('totalScore')} />
                    <NumberInput label="مؤشر التوحد" decimalScale={2} {...form.getInputProps('autismIndex')} />
                    <Button onClick={() => form.onSubmit(handleManualSubmit)()} loading={importMutation.isPending}>إضافة</Button>
                </Group>

                <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="تعديل تعيين المؤشر">
                    <NumberInput label="الدرجة الموزونة الكلية" {...editForm.getInputProps('totalScore')} mb="sm" />
                    <NumberInput label="مؤشر التوحد" decimalScale={2} {...editForm.getInputProps('autismIndex')} mb="md" />
                    <Button fullWidth onClick={() => editForm.onSubmit((v) => updateMutation.mutate({
                        id: v.id,
                        total_weighted_score: v.totalScore,
                        autism_index: v.autismIndex
                    }))()}>تحديث</Button>
                </Modal>
            </Paper>
        </Group>
    );
}

function SeverityTab({ versionId }: { versionId: number }) {
    const [modalOpen, setModalOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: severities } = useQuery({
        queryKey: ['severity', versionId],
        queryFn: () => AdminService.getSeverityConversions(versionId)
    });

    const createMutation = useMutation({
        mutationFn: (vals: any) => AdminService.createSeverityConversion({ ...vals, versionId }),
        onSuccess: () => {
            notifications.show({ message: 'تم إضافة قاعدة الشدة', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['severity', versionId] });
            form.reset();
        }
    });

    const updateMutation = useMutation({
        mutationFn: (vals: any) => AdminService.updateSeverityConversion(vals.id, vals),
        onSuccess: () => {
            notifications.show({ message: 'تم تحديث قاعدة الشدة', color: 'green' });
            queryClient.invalidateQueries({ queryKey: ['severity', versionId] });
            setModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => AdminService.deleteSeverityConversion(id),
        onSuccess: () => {
            notifications.show({ message: 'تم حذف قاعدة الشدة', color: 'red' });
            queryClient.invalidateQueries({ queryKey: ['severity', versionId] });
        }
    });

    const form = useForm({
        initialValues: { indexMin: 0, indexMax: 0, percentile: '', severity: '' },
    });

    const editForm = useForm({
        initialValues: { id: 0, indexMin: 0, indexMax: 0, percentile: '', severity: '' },
    });

    const openEditModal = (rule: any) => {
        editForm.setValues({
            id: rule.id,
            indexMin: rule.index_min,
            indexMax: rule.index_max,
            percentile: rule.percentile_rank,
            severity: rule.severity_label
        });
        setModalOpen(true);
    };

    const sortedRules = severities?.sort((a: any, b: any) => a.index_min - b.index_min);

    return (
        <Paper withBorder p="md">
            <Title order={4} mb="md">قواعد الشدة (مؤشر التوحد {"->"} الشدة)</Title>
            <Table striped highlightOnHover withTableBorder>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>نطاق المؤشر</Table.Th>
                        <Table.Th>الرتبة المئينية</Table.Th>
                        <Table.Th>الشدة</Table.Th>
                        <Table.Th>الإجراءات</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {sortedRules?.map((r: any) => (
                        <Table.Tr key={r.id}>
                            <Table.Td>{r.index_min} - {r.index_max}</Table.Td>
                            <Table.Td>{r.percentile_rank}</Table.Td>
                            <Table.Td fw={700}>
                                <Badge color={r.severity_label.includes('High') ? 'red' : r.severity_label.includes('Moderate') ? 'orange' : 'green'}>{r.severity_label}</Badge>
                            </Table.Td>
                            <Table.Td>
                                <Group gap={4}>
                                    <ActionIcon variant="light" color="blue" onClick={() => openEditModal(r)}>
                                        <IconEdit size={16} />
                                    </ActionIcon>
                                    <ActionIcon variant="light" color="red" onClick={() => {
                                        if (confirm('هل أنت متأكد من حذف القاعدة؟')) deleteMutation.mutate(r.id);
                                    }}>
                                        <IconTrash size={16} />
                                    </ActionIcon>
                                </Group>
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>

            <Group align="flex-end" mt="md" grow>
                <NumberInput label="الحد الأدنى للمؤشر" decimalScale={2} {...form.getInputProps('indexMin')} />
                <NumberInput label="الحد الأقصى للمؤشر" decimalScale={2} {...form.getInputProps('indexMax')} />
                <TextInput label="الرتبة المئينية" {...form.getInputProps('percentile')} />
                <TextInput label="تصنيف الشدة" {...form.getInputProps('severity')} />
            </Group>
            <Button fullWidth mt="sm" onClick={() => form.onSubmit((v) => createMutation.mutate(v))()} loading={createMutation.isPending}>إضافة قاعدة</Button>

            <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="تعديل قاعدة الشدة">
                <NumberInput label="الحد الأدنى للمؤشر" decimalScale={2} {...editForm.getInputProps('indexMin')} mb="sm" />
                <NumberInput label="الحد الأقصى للمؤشر" decimalScale={2} {...editForm.getInputProps('indexMax')} mb="sm" />
                <TextInput label="الرتبة المئينية" {...editForm.getInputProps('percentile')} mb="sm" />
                <TextInput label="تصنيف الشدة" {...editForm.getInputProps('severity')} mb="sm" />
                <Button fullWidth onClick={() => updateMutation.mutate(editForm.values)}>تحديث القاعدة</Button>
            </Modal>
        </Paper>
    );
}

export function ScoringDetail() {
    const { versionId } = useParams();

    return (
        <div>
            <Title order={2} mb="lg">تعديل الإصدار #{versionId}</Title>
            <Tabs defaultValue="questions">
                <Tabs.List>
                    <Tabs.Tab value="questions">الأسئلة</Tabs.Tab>
                    <Tabs.Tab value="conversions">قواعد الدرجات (خام {"->"} موزون)</Tabs.Tab>
                    <Tabs.Tab value="mapping">تعيين مؤشر التوحد (موزون {"->"} مؤشر)</Tabs.Tab>
                    <Tabs.Tab value="severity">قواعد الشدة (مؤشر {"->"} شدة)</Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="questions" pt="xs">
                    <QuestionsTab />
                </Tabs.Panel>

                <Tabs.Panel value="conversions" pt="xs">
                    <ConversionsTab versionId={Number(versionId)} />
                </Tabs.Panel>

                <Tabs.Panel value="severity" pt="xs">
                    <SeverityTab versionId={Number(versionId)} />
                </Tabs.Panel>

                <Tabs.Panel value="mapping" pt="xs">
                    <AutismIndexTab versionId={Number(versionId)} />
                </Tabs.Panel>
            </Tabs>
        </div>
    );
}
