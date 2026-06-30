import { useState } from 'react';
import { Container, Title, Text, Group, Button, Paper, TextInput, Textarea, SimpleGrid, ActionIcon, Stack, Modal, Badge, Select, Switch, Card, Image } from '@mantine/core';
import { IconPlus, IconTrash, IconArrowRight, IconEdit, IconUpload, IconEyeOff } from '@tabler/icons-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as GameService from '../services/gameService';

const API_BASE = 'http://localhost:3000'; 

export default function GameEditor() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', description: '', repeatCount: 1, mode: 'AUTO' as 'AUTO' | 'MANUAL', isHidden: false });
    const [editingCategory, setEditingCategory] = useState<any>(null);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

    const { data: games } = useQuery({ queryKey: ['games'], queryFn: GameService.getGames });
    
    // التعديل هنا: جلب كل التصنيفات للأدمن لضمان ظهور المخفي
    const { data: categories, isLoading: categoriesLoading } = useQuery({
        queryKey: ['categories', gameId],
        queryFn: () => GameService.getAllCategoriesForAdmin()
    });

    const currentGame = games?.find(g => g.id === Number(gameId));

    if (!currentGame) return <Text>جاري تحميل بيانات اللعبة...</Text>;

    return (
        <Container size="xl" py="md">
            <Group justify="space-between" mb="xl">
                <Group>
                    <ActionIcon variant="subtle" onClick={() => navigate('/games')}><IconArrowRight size={20} /></ActionIcon>
                    <Title order={2}>إدارة لعبة: {currentGame.name}</Title>
                </Group>
                <Button leftSection={<IconPlus size={16} />} onClick={() => {
                    setNewCategory({ name: '', description: '', repeatCount: 1, mode: 'AUTO', isHidden: false });
                    setIsCategoryModalOpen(true);
                }}>تصنيف جديد</Button>
            </Group>

            <SimpleGrid cols={{ base: 1, md: 4 }} spacing="md">
                <Stack gap="sm">
                    {categoriesLoading ? <Text>جاري التحميل...</Text> : categories?.filter(c => c.game_id === Number(gameId)).map(category => (
                        <CategoryCard 
                            key={category.id} 
                            category={category} 
                            isSelected={selectedCategoryId === category.id} 
                            onClick={() => setSelectedCategoryId(category.id)} 
                            onEdit={() => { 
                                setEditingCategory(category); 
                                setNewCategory({name: category.name, description: category.description, repeatCount: category.repeat_count, mode: category.mode, isHidden: !!category.is_hidden}); 
                                setIsEditModalOpen(true); 
                            }}
                            onDelete={() => { GameService.deleteCategory(category.id).then(() => queryClient.invalidateQueries({ queryKey: ['categories', gameId] })); }}
                        />
                    ))}
                </Stack>
                <div style={{ gridColumn: 'span 3' }}>
                    {selectedCategoryId && <CategoryDetailManager categoryId={selectedCategoryId} />}
                </div>
            </SimpleGrid>

            <Modal opened={isCategoryModalOpen || isEditModalOpen} onClose={() => { setIsCategoryModalOpen(false); setIsEditModalOpen(false); }} title={isEditModalOpen ? "تعديل التصنيف" : "إضافة تصنيف"}>
                <Stack>
                    <TextInput label="اسم التصنيف" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} />
                    <Textarea label="الوصف" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
                    <Select label="نظام اللعب" data={['AUTO', 'MANUAL']} value={newCategory.mode} onChange={(val) => setNewCategory({ ...newCategory, mode: val as any })} />
                    <Switch label="إخفاء من القائمة (للمستخدم النهائي)" checked={newCategory.isHidden} onChange={(e) => setNewCategory({ ...newCategory, isHidden: e.currentTarget.checked })} />
                    <Button onClick={() => { 
                        isEditModalOpen ? GameService.updateCategory(editingCategory.id, newCategory.name, newCategory.description, newCategory.repeatCount, newCategory.mode, newCategory.isHidden).then(() => { queryClient.invalidateQueries({ queryKey: ['categories', gameId] }); setIsEditModalOpen(false); })
                        : GameService.createCategory(Number(gameId), newCategory.name, newCategory.description, newCategory.repeatCount, newCategory.mode, newCategory.isHidden).then(() => { queryClient.invalidateQueries({ queryKey: ['categories', gameId] }); setIsCategoryModalOpen(false); });
                    }}>حفظ</Button>
                </Stack>
            </Modal>
        </Container>
    );
}

function CategoryCard({ category, isSelected, onClick, onEdit, onDelete }: any) {
    const { data: items } = useQuery({ queryKey: ['items', category.id], queryFn: () => GameService.getGameItems(category.id) });
    const isHidden = !!category.is_hidden;
    
    return (
        <Paper 
            p="md" 
            withBorder 
            radius="md" 
            style={{ 
                cursor: 'pointer', 
                backgroundColor: isSelected ? 'var(--mantine-color-gray-0)' : (isHidden ? '#fff5f5' : 'white'),
                border: isSelected ? '2px solid var(--mantine-color-teal-6)' : (isHidden ? '2px dashed var(--mantine-color-red-5)' : '1px solid var(--mantine-color-gray-3)')
            }} 
            onClick={onClick}
        >
            <Group justify="space-between">
                <Group>
                    <Badge size="xl" variant="filled" color={isHidden ? "red" : "teal"} circle fw={700}>
                        {items?.length || 0}
                    </Badge>
                    <Stack gap={0}>
                        <Text fw={700} size="md">{category.name}</Text>
                        {isHidden && <Group gap={2} c="red"><IconEyeOff size={12}/> <Text size="xs">مخفي</Text></Group>}
                    </Stack>
                </Group>
                <Group gap={4}>
                    <ActionIcon variant="subtle" color="gray" onClick={(e) => { e.stopPropagation(); onEdit(); }}><IconEdit size={18} /></ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={(e) => { e.stopPropagation(); onDelete(); }}><IconTrash size={18} /></ActionIcon>
                </Group>
            </Group>
        </Paper>
    );
}

function CategoryDetailManager({ categoryId }: { categoryId: number }) {
    const { data: items } = useQuery({ queryKey: ['items', categoryId], queryFn: () => GameService.getGameItems(categoryId) });
    const queryClient = useQueryClient();
    
    return (
        <Paper p="md" withBorder radius="md">
            <Button component="label" leftSection={<IconUpload size={16} />} variant="light" color="teal"> 
                رفع صورة جديدة
                <input type="file" hidden accept="image/*" onChange={(e) => e.target.files && GameService.uploadGameItem(categoryId, e.target.files[0]).then(() => queryClient.invalidateQueries({ queryKey: ['items', categoryId] }))} />
            </Button>
            <SimpleGrid cols={4} mt="md">
                {items?.map((item: any) => (
                    <Card key={item.id} withBorder>
                        <Card.Section>
                            <Image src={`${API_BASE}${item.image_url}`} height={120} fit="cover" />
                        </Card.Section>
                        <ActionIcon color="red" variant="subtle" mt="sm" onClick={() => GameService.deleteGameItem(item.id).then(() => queryClient.invalidateQueries({ queryKey: ['items', categoryId] }))}>
                            <IconTrash size={16}/>
                        </ActionIcon>
                    </Card>
                ))}
            </SimpleGrid>
        </Paper>
    );
}