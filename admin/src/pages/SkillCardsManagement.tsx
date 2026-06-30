import { useEffect, useMemo, useState } from 'react';
import {
  ActionIcon, Badge, Button, Card, Container, FileInput, Group, Image, Modal,
  MultiSelect, NumberInput, Select, SimpleGrid, Stack, Switch, Text, TextInput,
  Textarea, Title,
} from '@mantine/core';
import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import * as GameService from '../services/gameService';
import * as SkillCardService from '../services/skillCardService';

const emptyForm: SkillCardService.SkillCardInput = {
  titleAr: '',
  description: '',
  childType: 'BOTH',
  sequenceOrder: 0,
  isActive: true,
  categoryIds: [],
  image: null,
  audio: null,
};

export default function SkillCardsManagement() {
  const queryClient = useQueryClient();
  const [opened, setOpened] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SkillCardService.SkillCardInput>(emptyForm);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [imagePreviewUrl, audioPreviewUrl]);

  const closeAndReset = () => {
    setOpened(false);
    setEditingId(null);
    setForm(emptyForm);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
  };

  const handleImageChange = (file: File | null) => {
    setForm(prev => ({ ...prev, image: file }));
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    if (file) {
      setImagePreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAudioChange = (file: File | null) => {
    setForm(prev => ({ ...prev, audio: file }));
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
    if (file) {
      setAudioPreviewUrl(URL.createObjectURL(file));
    }
  };

  const cardsQuery = useQuery({ queryKey: ['skill-cards'], queryFn: SkillCardService.getCards });
  const gamesQuery = useQuery({ queryKey: ['games'], queryFn: GameService.getGames });

  // هنا التعديل الوحيد: استخدام دالة الادمن الجديدة لرؤية كل التصنيفات بما فيها المخفية
  const categoriesQuery = useQuery({
    queryKey: ['all-game-categories-admin'],
    enabled: !!gamesQuery.data,
    queryFn: async () => {
      const allCategories = await GameService.getAllCategoriesForAdmin(); 
      const games = gamesQuery.data || [];
      return allCategories.map((category: any) => ({
        ...category,
        gameName: games.find(g => g.id === category.game_id)?.name || 'لعبة مجهولة',
      }));
    },
  });

  const categoryOptions = useMemo(
    () => (categoriesQuery.data || []).map(category => ({
      value: String(category.id),
      // إظهار التسمية الأصلية مع كلمة (مخفية) إذا كانت مخفية
      label: `${category.gameName} - ${category.name}${category.is_hidden ? ' (مخفية)' : ''}`,
    })),
    [categoriesQuery.data],
  );

  const editingCard = cardsQuery.data?.find(c => c.id === editingId);

  const saveMutation = useMutation({
    mutationFn: () => editingId
      ? SkillCardService.updateCard(editingId, form)
      : SkillCardService.createCard(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skill-cards'] });
      closeAndReset();
      notifications.show({ color: 'teal', message: 'تم حفظ الكارت التعليمي' });
    },
    onError: () => notifications.show({ color: 'red', message: 'تعذر حفظ الكارت' }),
  });
  const deactivateMutation = useMutation({
    mutationFn: SkillCardService.deactivateCard,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['skill-cards'] }),
  });

  const openEdit = (card: SkillCardService.SkillCard) => {
    setEditingId(card.id);
    setForm({
      titleAr: card.title_ar,
      description: card.description || '',
      childType: card.child_type,
      sequenceOrder: card.sequence_order,
      isActive: Boolean(card.is_active),
      categoryIds: card.categories.map(category => category.category_id),
      image: null,
      audio: null,
    });
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl(null);
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
      setAudioPreviewUrl(null);
    }
    setOpened(true);
  };
  const valid = Boolean(
    form.titleAr.trim()
      && form.categoryIds.length
      && (editingId !== null || (form.image && form.audio)),
  );

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" mb="xl">
        <div>
          <Title order={2}>إدارة تنمية المهارات</Title>
          <Text c="dimmed">إنشاء الكروت وربطها بتصنيفات الألعاب بالترتيب.</Text>
        </div>
        <Button leftSection={<IconPlus size={18} />} onClick={() => {
          setEditingId(null);
          setForm(emptyForm);
          if (imagePreviewUrl) {
            URL.revokeObjectURL(imagePreviewUrl);
            setImagePreviewUrl(null);
          }
          if (audioPreviewUrl) {
            URL.revokeObjectURL(audioPreviewUrl);
            setAudioPreviewUrl(null);
          }
          setOpened(true);
        }}>إضافة كارت</Button>
      </Group>

      <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }}>
        {cardsQuery.data?.map(card => (
          <Card key={card.id} withBorder shadow="sm">
            <Card.Section><Image src={SkillCardService.mediaUrl(card.image_url)} h={180} fit="contain" /></Card.Section>
            <Group justify="space-between" mt="md">
              <Text fw={700}>{card.title_ar}</Text>
              <Badge color={card.is_active ? 'teal' : 'gray'}>{card.is_active ? 'نشط' : 'غير نشط'}</Badge>
            </Group>
            <Text size="sm" c="dimmed">{card.description}</Text>
            <Group gap="xs" mt="sm">
              <Badge variant="light">{card.child_type}</Badge>
              <Badge variant="light">الترتيب: {card.sequence_order}</Badge>
              <Badge variant="light">{card.categories.length} ألعاب</Badge>
            </Group>
            <Stack gap={4} mt="sm">
              {card.categories.map(category => (
                <Text size="xs" key={category.category_id}>
                  {category.sort_order + 1}. {category.game_name} - {category.name}
                </Text>
              ))}
            </Stack>
            <audio controls src={SkillCardService.mediaUrl(card.audio_url)} style={{ width: '100%', marginTop: 12 }} />
            <Group justify="flex-end" mt="md">
              <ActionIcon variant="light" onClick={() => openEdit(card)}><IconEdit size={17} /></ActionIcon>
              <ActionIcon
                color="red"
                variant="light"
                disabled={!card.is_active}
                onClick={() => deactivateMutation.mutate(card.id)}
              ><IconTrash size={17} /></ActionIcon>
            </Group>
          </Card>
        ))}
      </SimpleGrid>

      <Modal opened={opened} onClose={closeAndReset} title={editingId ? 'تعديل الكارت' : 'إضافة كارت'} size="lg">
        <Stack>
          <TextInput required label="العنوان بالعربية" value={form.titleAr}
            onChange={event => setForm({ ...form, titleAr: event.currentTarget.value })} />
          <Textarea label="الوصف" value={form.description}
            onChange={event => setForm({ ...form, description: event.currentTarget.value })} />
          <Group grow>
            <Select label="نوع الطفل" data={[
              { value: 'VERBAL', label: 'ناطق' },
              { value: 'NON_VERBAL', label: 'غير ناطق' },
              { value: 'BOTH', label: 'كلاهما' },
            ]} value={form.childType}
              onChange={value => value && setForm({ ...form, childType: value as SkillCardService.SkillCardInput['childType'] })} />
            <NumberInput label="ترتيب الظهور" min={0} value={form.sequenceOrder}
              onChange={value => setForm({ ...form, sequenceOrder: Number(value) })} />
          </Group>
          <MultiSelect required searchable label="الألعاب بالترتيب"
            description="ترتيب الاختيار هو ترتيب تشغيل الألعاب."
            data={categoryOptions} value={form.categoryIds.map(String)}
            onChange={values => setForm({ ...form, categoryIds: values.map(Number) })} />
          <Group grow align="start">
            <Stack gap="xs">
              <FileInput required={!editingId} accept="image/*" label="صورة الكارت" value={form.image}
                onChange={handleImageChange} />
              {imagePreviewUrl ? (
                <Stack gap={4}>
                  <Text size="xs" c="dimmed">معاينة الصورة المختارة:</Text>
                  <Image src={imagePreviewUrl} h={120} fit="contain" style={{ border: '1px solid #eee', borderRadius: 8 }} />
                </Stack>
              ) : editingCard?.image_url ? (
                <Stack gap={4}>
                  <Text size="xs" c="dimmed">الصورة الحالية للكارت:</Text>
                  <Image src={SkillCardService.mediaUrl(editingCard.image_url)} h={120} fit="contain" style={{ border: '1px solid #eee', borderRadius: 8 }} />
                </Stack>
              ) : null}
            </Stack>
            <Stack gap="xs">
              <FileInput required={!editingId} accept="audio/*" label="التسجيل الصوتي" value={form.audio}
                onChange={handleAudioChange} />
              {audioPreviewUrl ? (
                <Stack gap={4}>
                  <Text size="xs" c="dimmed">معاينة الصوت المختار:</Text>
                  <audio controls src={audioPreviewUrl} style={{ width: '100%', height: 40 }} />
                </Stack>
              ) : editingCard?.audio_url ? (
                <Stack gap={4}>
                  <Text size="xs" c="dimmed">التسجيل الصوتي الحالي:</Text>
                  <audio controls src={SkillCardService.mediaUrl(editingCard.audio_url)} style={{ width: '100%', height: 40 }} />
                </Stack>
              ) : null}
            </Stack>
          </Group>
          <Switch label="الكارت نشط" checked={form.isActive}
            onChange={event => setForm({ ...form, isActive: event.currentTarget.checked })} />
          <Button disabled={!valid} loading={saveMutation.isPending} onClick={() => saveMutation.mutate()}>حفظ</Button>
        </Stack>
      </Modal>
    </Container>
  );
}