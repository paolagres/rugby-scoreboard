import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Match, ThemeKey } from '../types';
import { THEMES } from '../constants';

interface HomeScreenProps {
  matches: Match[];
  loadingList: boolean;
  listError: boolean;
  labels: Record<string, string>;
  theme: ThemeKey;
  primaryTone: string;
  lightTone: string;
  midTone: string;
  periodLabels: Record<number, string>;
  onCreateClick: () => void;
  onThemeClick: (theme: ThemeKey) => void;
  onOpenMatch: (match: Match) => void;
  onDeleteMatch: (id: string) => void;
}

export const HomeScreen = ({
  matches,
  loadingList,
  listError,
  labels,
  theme,
  primaryTone,
  lightTone,
  midTone,
  periodLabels,
  onCreateClick,
  onThemeClick,
  onOpenMatch,
  onDeleteMatch,
}: HomeScreenProps) => {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  return (
    <>
      <Box
        position="sticky" top={0} zIndex={20} bg="white"
        p={3} borderRadius="16px" border={`2px solid ${primaryTone}`}
      >
        <Flex align="center" justify="space-between">
          <Text fontSize="lg" fontWeight="black" letterSpacing="wider" color={primaryTone}>
            {labels.appTitle}
          </Text>
        </Flex>
        <HStack mt={3} spacing={2} align="center" justify="space-between">
          <HStack spacing={2}>
            {(['pink', 'blue', 'yellow', 'red'] as ThemeKey[]).map((key) => (
              <Box
                key={key}
                w={4} h={4}
                borderRadius="full"
                bg={THEMES[key].P}
                cursor="pointer"
                border={theme === key ? '2px solid white' : '2px solid transparent'}
                onClick={() => onThemeClick(key)}
              />
            ))}
          </HStack>
          <Button size="sm" bg={primaryTone} color="white" onClick={onCreateClick} _hover={{ bg: midTone }}>
            {labels.createMatch}
          </Button>
        </HStack>
      </Box>

      <Box>
        <Text mb={3} fontWeight="bold">
          {labels.selectMatch}
        </Text>
        {listError ? (
          <Center py={8}>
            <Text color="red.500">Impossible de charger les matchs. Vérifiez votre connexion.</Text>
          </Center>
        ) : loadingList && matches.length === 0 ? (
          <Center py={8}>
            <Text color="#888">Chargement…</Text>
          </Center>
        ) : matches.length === 0 ? (
          <Text color="#666">{labels.noMatches}</Text>
        ) : (
          <Stack spacing={3}>
            {matches.map((item) => {
              const running = item.timerRunning;
              return (
                <Box key={item.id} p={3} bg="white" borderRadius="18px" border="1px solid #ddd">
                  <Flex align="center" justify="space-between" mb={3}>
                    <Box>
                      <Text fontSize="sm" color="#666">
                        {item.name || `${item.teamA} ${labels.vs} ${item.teamB}`}
                      </Text>
                      <HStack spacing={2} mt={2}>
                        <Badge colorScheme={running ? 'green' : 'gray'} borderRadius="full">
                          {running ? '●' : '○'}
                        </Badge>
                        <Badge colorScheme="purple" borderRadius="full">
                          {periodLabels[item.period]}
                        </Badge>
                      </HStack>
                    </Box>
                    <Button size="sm" variant="outline" onClick={() => onOpenMatch(item)} borderColor={primaryTone} color={primaryTone} _hover={{ bg: lightTone }}>
                      {labels.open}
                    </Button>
                  </Flex>
                  <Flex align="center" justify="space-between">
                    <Text fontWeight="black" fontSize="xl" textTransform="uppercase">{item.teamA}</Text>
                    <Text fontSize="3xl" fontWeight="black">{item.scoreA} - {item.scoreB}</Text>
                    <Text fontWeight="black" fontSize="xl" textTransform="uppercase">{item.teamB}</Text>
                  </Flex>
                  <Flex mt={3} justify="flex-end">
                    {pendingDeleteId === item.id ? (
                      <HStack spacing={2}>
                        <Button size="xs" onClick={() => setPendingDeleteId(null)}>
                          {labels.cancel}
                        </Button>
                        <Button size="xs" colorScheme="red" onClick={() => { onDeleteMatch(item.id); setPendingDeleteId(null); }}>
                          {labels.confirmDelete}
                        </Button>
                      </HStack>
                    ) : (
                      <Button size="xs" variant="ghost" onClick={() => setPendingDeleteId(item.id)}>
                        {labels.delete}
                      </Button>
                    )}
                  </Flex>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>
    </>
  );
};
