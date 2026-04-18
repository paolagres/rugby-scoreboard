import { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  HStack,
  Input,
  Stack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { supabase } from '../lib/supabase';
import { buildEmptyMatch, createCode, createId, matchToRow } from '../lib/helpers';
import { Match } from '../types';
import { TeamColorSelector } from '../components/TeamColorSelector';

interface CreateScreenProps {
  labels: Record<string, string>;
  primaryTone: string;
  midTone: string;
  onBack: () => void;
  onMatchCreated: (match: Match, matchId: string) => void;
}

export const CreateScreen = ({
  labels,
  primaryTone,
  midTone,
  onBack,
  onMatchCreated,
}: CreateScreenProps) => {
  const [nameInput, setNameInput] = useState('');
  const [teamAInput, setTeamAInput] = useState('');
  const [teamBInput, setTeamBInput] = useState('');
  const [teamAColor, setTeamAColor] = useState('#4299e1');
  const [teamBColor, setTeamBColor] = useState('#ed8936');
  const [halfDuration, setHalfDuration] = useState(40);
  const [halfCustom, setHalfCustom] = useState(40);
  const toast = useToast();

  const handleCreateMatch = async () => {
    if (!teamAInput.trim() || !teamBInput.trim()) {
      toast({ title: 'Remplissez les deux équipes', status: 'warning', duration: 2200, isClosable: true });
      return;
    }
    const id = createId(6);
    const watcherCode = createCode(5);
    const editorCode = createCode(8);
    const newMatch = buildEmptyMatch(
      id,
      watcherCode,
      editorCode,
      nameInput.trim(),
      teamAInput.trim().toUpperCase(),
      teamBInput.trim().toUpperCase(),
      halfDuration,
      teamAColor,
      teamBColor,
    );

    const { error } = await supabase.from('matches').insert(matchToRow(newMatch));
    if (error) {
      toast({ title: labels.matchUpdated, status: 'error', duration: 2400, isClosable: true });
      console.error(error);
      return;
    }

    toast({ title: labels.matchCreated, status: 'success', duration: 2400, isClosable: true });
    onMatchCreated(newMatch, id);
  };

  return (
    <>
      <Box
        position="sticky" top={0} zIndex={20} bg="white"
        p={4} borderRadius="16px" border={`2px solid ${primaryTone}`}
      >
        <Flex align="center" justify="space-between">
          <Button size="sm" variant="ghost" onClick={onBack}>←</Button>
          <Text fontWeight="black" letterSpacing="wider" color={primaryTone}>
            {labels.createMatch}
          </Text>
        </Flex>
      </Box>
      <Stack spacing={3}>
        <Box>
          <Text mb={1} color="#1a1a1a">{labels.matchName} ({labels.optional})</Text>
          <Input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder={labels.matchName} bg="white" color="#1a1a1a" />
        </Box>
        <Box>
          <Text mb={1} color="#1a1a1a">{labels.homeTeam}</Text>
          <HStack gap={2} align="flex-start">
            <Input flex={1} value={teamAInput} onChange={(e) => setTeamAInput(e.target.value)} placeholder={labels.homeTeam} bg="white" color="#1a1a1a" />
            <Box w="150px">
              <TeamColorSelector value={teamAColor} onChange={setTeamAColor} teamLabel={labels.homeTeam} />
            </Box>
          </HStack>
        </Box>
        <Box>
          <Text mb={1} color="#1a1a1a">{labels.awayTeam}</Text>
          <HStack gap={2} align="flex-start">
            <Input flex={1} value={teamBInput} onChange={(e) => setTeamBInput(e.target.value)} placeholder={labels.awayTeam} bg="white" color="#1a1a1a" />
            <Box w="150px">
              <TeamColorSelector value={teamBColor} onChange={setTeamBColor} teamLabel={labels.awayTeam} />
            </Box>
          </HStack>
        </Box>
        <Box>
          <Text mb={2}>{labels.halfDuration}</Text>
          <HStack spacing={2} wrap="wrap">
            {[20, 30, 35, 40, 45].map((value) => (
              <Button key={value} size="sm" variant={halfDuration === value ? 'solid' : 'outline'} onClick={() => { setHalfDuration(value); setHalfCustom(value); }}>
                {value}
              </Button>
            ))}
          </HStack>
          <Input
            mt={2}
            type="number"
            min={10}
            value={halfCustom}
            onChange={(e) => {
              const next = Number(e.target.value) || 0;
              setHalfCustom(next);
              setHalfDuration(next);
            }}
            placeholder={labels.custom}
          />
        </Box>
        <Button bg={primaryTone} color="white" onClick={handleCreateMatch} _hover={{ bg: midTone }}>
          {labels.start}
        </Button>
      </Stack>
    </>
  );
};
