import { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  Input,
  Text,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { supabase } from '../lib/supabase';
import { rowToMatch } from '../lib/helpers';
import { Match } from '../types';

interface AccessScreenProps {
  selectedMatch: Match | null;
  labels: Record<string, string>;
  primaryTone: string;
  midTone: string;
  onBack: () => void;
  onAccessGranted: (match: Match, isEditor: boolean) => void;
}

export const AccessScreen = ({
  selectedMatch,
  labels,
  primaryTone,
  midTone,
  onBack,
  onAccessGranted,
}: AccessScreenProps) => {
  const [accessEditorCode, setAccessEditorCode] = useState('');
  const toast = useToast();

  const handleAccessEditor = async () => {
    if (!selectedMatch) {
      toast({ title: labels.invalidMatch, status: 'warning', duration: 2400, isClosable: true });
      return;
    }
    if (!accessEditorCode.trim()) {
      toast({ title: labels.enterCodeLabel, status: 'warning', duration: 2400, isClosable: true });
      return;
    }
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('id', selectedMatch.id)
      .maybeSingle();
    if (error || !data) {
      toast({ title: labels.invalidCode, status: 'error', duration: 2400, isClosable: true });
      return;
    }
    if (data.editor_code !== accessEditorCode.trim().toUpperCase()) {
      toast({ title: labels.invalidCode, status: 'error', duration: 2400, isClosable: true });
      return;
    }
    onAccessGranted(rowToMatch(data), true);
  };

  const handleAccessWatcher = async () => {
    if (!selectedMatch) {
      toast({ title: labels.invalidMatch, status: 'warning', duration: 2400, isClosable: true });
      return;
    }
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('id', selectedMatch.id)
      .maybeSingle();
    if (error || !data) {
      toast({ title: labels.invalidCode, status: 'error', duration: 2400, isClosable: true });
      return;
    }
    onAccessGranted(rowToMatch(data), false);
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
            {labels.matchPreview}
          </Text>
        </Flex>
      </Box>
      {!selectedMatch ? (
        <Text color="#666">{labels.noMatchSelected}</Text>
      ) : (
        <Box p={4} bg="white" borderRadius="18px" border="1px solid #ddd">
          <Text fontWeight="bold" mb={2} textTransform="uppercase" color="#1a1a1a">
            {selectedMatch.teamA} {labels.vs} {selectedMatch.teamB}
          </Text>
          <Text mb={3} color="#666">{selectedMatch.name}</Text>
          <VStack spacing={3}>
            <Box w="100%">
              <Button w="100%" colorScheme="blue" onClick={handleAccessEditor} color="white" bg={primaryTone} _hover={{ bg: midTone }} mb={2}>
                {labels.editorMode}
              </Button>
              <Input
                placeholder={labels.enterEditorCode}
                value={accessEditorCode}
                onChange={(e) => setAccessEditorCode(e.target.value)}
              />
            </Box>
            <Box w="100%">
              <Button w="100%" variant="outline" onClick={handleAccessWatcher} borderColor={primaryTone} color={primaryTone}>
                {labels.viewerMode}
              </Button>
            </Box>
          </VStack>
        </Box>
      )}
    </>
  );
};
