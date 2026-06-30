import { Container, Title, SimpleGrid, Card, Text, Badge, Button, Group, ThemeIcon, rem } from '@mantine/core';
import { IconDeviceGamepad2, IconArrowRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import * as GameService from '../services/gameService';

export default function GamesManagement() {
    const navigate = useNavigate();
    const { data: games, isLoading } = useQuery({
        queryKey: ['games'],
        queryFn: GameService.getGames
    });

    return (
        <Container size="lg" py="xl">
            <Group justify="space-between" mb="xl">
                <div>
                    <Title order={2} fw={900}>إدارة الألعاب</Title>
                    <Text c="dimmed" size="sm">إدارة محتوى الألعاب المتاحة في تطبيق الهاتف</Text>
                </div>
            </Group>

            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                {games?.map((game) => (
                    <Card key={game.id} shadow="sm" padding="lg" radius="md" withBorder>
                        <Card.Section withBorder inheritPadding py="xs">
                            <Group justify="space-between">
                                <ThemeIcon variant="light" color="teal" size="lg" radius="md">
                                    <IconDeviceGamepad2 style={{ width: rem(20), height: rem(20) }} />
                                </ThemeIcon>
                                <Badge color="teal" variant="light">نشط</Badge>
                            </Group>
                        </Card.Section>

                        <Text fw={700} size="lg" mt="md">{game.name}</Text>
                        <Text size="sm" c="dimmed" mt="xs" style={{ minHeight: rem(40) }}>
                            {game.description}
                        </Text>

                        <Button 
                            variant="light" 
                            color="teal" 
                            fullWidth 
                            mt="xl" 
                            radius="md"
                            rightSection={<IconArrowRight size={16} />}
                            onClick={() => navigate(`/games/${game.id}`)}
                        >
                            إدارة اللعبة
                        </Button>
                    </Card>
                ))}
            </SimpleGrid>

            {isLoading && <Text ta="center" mt="xl">جاري تحميل الألعاب...</Text>}
        </Container>
    );
}
