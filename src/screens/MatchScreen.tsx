import { useEffect, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Grid,
  HStack,
  Input,
  Progress,
  Stack,
  Text,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { useMatch } from '../hooks/useMatch';
import { calcSecs, formatSecs, getSuspensionRemaining, nextEventId } from '../lib/helpers';
import { Match, MatchEvent, CardKey, Suspension } from '../types';
import { SCORE_ACTIONS } from '../constants';
import { TeamColorSelector } from '../components/TeamColorSelector';

interface MatchScreenProps {
  matchId: string;
  isEditor: boolean;
  seedMatch: Match | undefined;
  labels: Record<string, string>;
  primaryTone: string;
  lightTone: string;
  midTone: string;
  periodLabels: Record<number, string>;
  onBack: () => void;
}

type ScoreModalState = {
  team: 'A' | 'B';
  actionKey: string;
  pts: number;
  icon: string;
  label: string;
};

const pad2 = (value: number) => String(value).padStart(2, '0');

export const MatchScreen = ({
  matchId,
  isEditor,
  seedMatch,
  labels,
  primaryTone,
  lightTone,
  midTone,
  periodLabels,
  onBack,
}: MatchScreenProps) => {
  const toast = useToast();
  const eventsEndRef = useRef<HTMLDivElement | null>(null);

  const { match, setMatch, loading: loadingMatch, fetchError, concurrentEditors, displaySecs, save } = useMatch(matchId, isEditor, seedMatch);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [legendsOpen, setLegendsOpen] = useState(false);
  const [scoreModalOpen, setScoreModalOpen] = useState(false);
  const [scoreModalState, setScoreModalState] = useState<ScoreModalState>({ team: 'A', actionKey: 'try', pts: 5, icon: '🏉', label: 'Try' });
  const [scoreModalPlayer, setScoreModalPlayer] = useState('');
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardModalState, setCardModalState] = useState<{ team: 'A' | 'B'; cardKey: CardKey | null }>({ team: 'A', cardKey: null });
  const [cardModalPlayer, setCardModalPlayer] = useState('');
  const [editingEvent, setEditingEvent] = useState<MatchEvent | null>(null);
  const [editActionKey, setEditActionKey] = useState('try');
  const [editPlayerNo, setEditPlayerNo] = useState('');

  useEffect(() => {
    if (editingEvent) {
      setEditActionKey(editingEvent.action);
      setEditPlayerNo(editingEvent.playerNo ?? '');
    }
  }, [editingEvent]);

  useEffect(() => {
    eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [match?.events.length]);

  const getTeamName = (side: 'A' | 'B') => match ? (side === 'A' ? match.teamA : match.teamB) : 'TEAM';
  const getPeriodName = (period: number) => periodLabels[period] || periodLabels[0];
  const currentSideSuspensions = (side: 'A' | 'B') => match ? (side === 'A' ? match.suspA : match.suspB) : [];

  const matchEvents = match?.events ?? [];
  const currentProgress = match ? Math.min(1, displaySecs / (match.halfMins * 60)) : 0;

  const recordEvent = async (next: Match, previous: Match) => {
    setMatch(next);
    if (isEditor) {
      const ok = await save(next, previous);
      if (!ok) toast({ title: 'Erreur de sauvegarde', status: 'error', duration: 3000, isClosable: true });
    }
  };

  const updateMatch = async (patch: Partial<Match>) => {
    if (!match) return;
    const previous = match;
    const next = { ...match, ...patch };
    setMatch(next);
    if (isEditor) {
      const ok = await save(next, previous);
      if (!ok) toast({ title: 'Erreur de sauvegarde', status: 'error', duration: 3000, isClosable: true });
    }
    return next;
  };

  const applyScore = async (team: 'A' | 'B', actionKey: string, pts: number, playerNo: string | null) => {
    if (!match) return;
    const nextId = nextEventId(match.events);
    const updated = { ...match };
    if (team === 'A') {
      updated.scoreA += pts;
      if (actionKey === 'try') updated.unconvertedA = 1;
      if (actionKey === 'conversion') updated.unconvertedA = Math.max(0, updated.unconvertedA - 1);
    } else {
      updated.scoreB += pts;
      if (actionKey === 'try') updated.unconvertedB = 1;
      if (actionKey === 'conversion') updated.unconvertedB = Math.max(0, updated.unconvertedB - 1);
    }
    const nextEvent: MatchEvent = {
      id: nextId,
      time: formatSecs(displaySecs),
      period: getPeriodName(match.period),
      team: getTeamName(team),
      action: actionKey,
      points: pts,
      side: team,
      type: 'score',
      cardKey: null,
      playerNo: playerNo || null,
    };
    updated.events = [...match.events, nextEvent];
    await recordEvent(updated, match);
    toast({ title: `${getTeamName(team)} ${actionKey.toUpperCase()}`, status: 'success', duration: 2200, isClosable: true });
  };

  const applyCard = async (team: 'A' | 'B', cardKey: CardKey, playerNo: string | null = null) => {
    if (!match) return;
    const nextId = nextEventId(match.events);
    const updated = { ...match };
    const isA = team === 'A';
    if (isA) {
      updated.cardsA = { ...match.cardsA, [cardKey]: match.cardsA[cardKey] + 1 };
    } else {
      updated.cardsB = { ...match.cardsB, [cardKey]: match.cardsB[cardKey] + 1 };
    }
    const suspension: Suspension = {
      id: nextId,
      cardKey,
      totalSecs: cardKey === 'Red' ? null : match.cardMins * 60,
      remainingSecs: cardKey === 'Red' ? null : match.cardMins * 60,
      timerStartedAt: cardKey === 'Red' ? null : Date.now(),
    };
    if (isA) {
      updated.suspA = [...match.suspA, suspension];
    } else {
      updated.suspB = [...match.suspB, suspension];
    }
    const nextEvent: MatchEvent = {
      id: nextId,
      time: formatSecs(displaySecs),
      period: getPeriodName(match.period),
      team: getTeamName(team),
      action: 'card',
      points: null,
      side: team,
      type: 'card',
      cardKey,
      playerNo: playerNo || null,
    };
    updated.events = [...match.events, nextEvent];
    await recordEvent(updated, match);
    toast({ title: `${getTeamName(team)} ${cardKey} card`, status: 'info', duration: 2200, isClosable: true });
  };

  const reverseEvent = async (event: MatchEvent) => {
    if (!match) return;
    const updated = { ...match };
    updated.events = match.events.filter((item) => item.id !== event.id);
    if (event.type === 'score' && event.points) {
      if (event.side === 'A') {
        updated.scoreA = Math.max(0, match.scoreA - event.points);
        if (event.action === 'try') updated.unconvertedA = 0;
        if (event.action === 'conversion') updated.unconvertedA = match.unconvertedA + 1;
      } else {
        updated.scoreB = Math.max(0, match.scoreB - event.points);
        if (event.action === 'try') updated.unconvertedB = 0;
        if (event.action === 'conversion') updated.unconvertedB = match.unconvertedB + 1;
      }
    }
    if (event.type === 'card' && event.cardKey) {
      if (event.side === 'A') {
        updated.cardsA = { ...match.cardsA, [event.cardKey]: Math.max(0, match.cardsA[event.cardKey] - 1) };
        updated.suspA = match.suspA.filter((s) => s.id !== event.id);
      } else {
        updated.cardsB = { ...match.cardsB, [event.cardKey]: Math.max(0, match.cardsB[event.cardKey] - 1) };
        updated.suspB = match.suspB.filter((s) => s.id !== event.id);
      }
    }
    setEditingEvent(null);
    await recordEvent(updated, match);
    toast({ title: labels.eventDeleted, status: 'warning', duration: 2200, isClosable: true });
  };

  const confirmEditEvent = async () => {
    if (!match || !editingEvent) return;
    const old = editingEvent;
    const updated = { ...match };
    if (old.type === 'score') {
      if (old.points) {
        if (old.side === 'A') {
          updated.scoreA = Math.max(0, updated.scoreA - old.points);
          if (old.action === 'try') updated.unconvertedA = 0;
          if (old.action === 'conversion') updated.unconvertedA = updated.unconvertedA + 1;
        } else {
          updated.scoreB = Math.max(0, updated.scoreB - old.points);
          if (old.action === 'try') updated.unconvertedB = 0;
          if (old.action === 'conversion') updated.unconvertedB = updated.unconvertedB + 1;
        }
      }
      const newAction = SCORE_ACTIONS.find((action) => action.key === editActionKey);
      if (!newAction) return;
      if (old.side === 'A') {
        updated.scoreA += newAction.pts;
        if (newAction.key === 'try') updated.unconvertedA = 1;
        if (newAction.key === 'conversion') updated.unconvertedA = Math.max(0, updated.unconvertedA - 1);
      } else {
        updated.scoreB += newAction.pts;
        if (newAction.key === 'try') updated.unconvertedB = 1;
        if (newAction.key === 'conversion') updated.unconvertedB = Math.max(0, updated.unconvertedB - 1);
      }
      updated.events = match.events.map((item) =>
        item.id === old.id ? { ...item, action: newAction.key, points: newAction.pts, playerNo: editPlayerNo || null } : item
      );
      setEditingEvent(null);
      await recordEvent(updated, match);
      toast({ title: labels.save, status: 'success', duration: 2200, isClosable: true });
    } else if (old.type === 'card') {
      updated.events = match.events.map((item) =>
        item.id === old.id ? { ...item, playerNo: editPlayerNo || null } : item
      );
      setEditingEvent(null);
      await recordEvent(updated, match);
      toast({ title: labels.save, status: 'success', duration: 2200, isClosable: true });
    }
  };

  const handleTimerToggle = async () => {
    if (!match) return;
    if (match.timerRunning) {
      await updateMatch({ timerRunning: false, timerBase: calcSecs(match), timerStartedAt: null });
    } else {
      await updateMatch({ timerRunning: true, timerStartedAt: Date.now() });
    }
  };

  const handleTimerReset = async () => updateMatch({ timerRunning: false, timerBase: 0, timerStartedAt: null });
  const adjustPeriod = async (period: number) => updateMatch({ period, timerRunning: false, timerBase: 0, timerStartedAt: null });
  const handleSecondHalf = async () => updateMatch({ period: 1, timerRunning: false, timerBase: 0, timerStartedAt: null, unconvertedA: 0, unconvertedB: 0 });

  const handleResetMatch = async () => {
    if (!match) return;
    const updated = {
      ...match,
      scoreA: 0, scoreB: 0,
      unconvertedA: 0, unconvertedB: 0,
      cardsA: { White: 0, Yellow: 0, Red: 0 },
      cardsB: { White: 0, Yellow: 0, Red: 0 },
      suspA: [], suspB: [],
      period: 0,
      timerRunning: false, timerBase: 0, timerStartedAt: null,
      events: [],
    };
    await recordEvent(updated, match);
    toast({ title: labels.resetMatch, status: 'info', duration: 2200, isClosable: true });
  };

  const getLeadingBadge = (side: 'A' | 'B') => {
    if (!match) return null;
    const { scoreA: a, scoreB: b } = match;
    if (a === b) return null;
    const winner = a > b ? 'A' : 'B';
    return winner === side ? (
      <Badge colorScheme="green" borderRadius="full" px={2} fontSize="xs">{labels.leading}</Badge>
    ) : null;
  };

  const renderEventLabel = (event: MatchEvent) => {
    if (event.type === 'card') return `${event.cardKey} card`;
    if (event.action === 'try') return labels.try;
    if (event.action === 'conversion') return labels.conversion;
    if (event.action === 'penalty') return labels.penalty;
    if (event.action === 'drop') return labels.drop;
    return event.action;
  };

  const renderSuspensionBadge = (suspension: Suspension, side: 'A' | 'B') => {
    const remaining = getSuspensionRemaining(suspension);
    const label = suspension.cardKey === 'Red'
      ? labels.sentOff
      : remaining !== null
        ? `${Math.floor(remaining / 60)}:${pad2(remaining % 60)}`
        : labels.sentOff;
    return (
      <Badge key={`${side}-${suspension.id}`} colorScheme={suspension.cardKey === 'Red' ? 'red' : suspension.cardKey === 'Yellow' ? 'yellow' : 'gray'}>
        {suspension.cardKey} {label}
      </Badge>
    );
  };

  return (
    <>
      <Box position="sticky" top={0} zIndex={20} bg="white" p={3} borderRadius="16px" border={`2px solid ${primaryTone}`}>
        <Flex align="center" justify="space-between">
          <Button size="sm" variant="ghost" onClick={onBack} color="#1a1a1a">←</Button>
          <HStack spacing={2}>
            <Badge colorScheme="red" borderRadius="full" fontWeight="bold">
              {labels.live} ●
            </Badge>
            <Text fontSize="sm" fontWeight="bold" color="#1a1a1a">
              {isEditor ? labels.editorMode : labels.viewerMode}
            </Text>
          </HStack>
          {isEditor && (
            <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)} borderColor={primaryTone} color={primaryTone}>
              {labels.settings}
            </Button>
          )}
        </Flex>
      </Box>

      {concurrentEditors && isEditor && (
        <Box bg="orange.100" border="1px solid" borderColor="orange.300" borderRadius="12px" p={3}>
          <Text fontSize="sm" color="orange.800" textAlign="center">
            ⚠️ Un autre éditeur est connecté — les modifications simultanées peuvent se remplacer.
          </Text>
        </Box>
      )}

      {fetchError ? (
        <Center py={16}>
          <Text color="red.500">Impossible de charger le match. Vérifiez votre connexion.</Text>
        </Center>
      ) : loadingMatch || !match ? (
        <Center py={16}>
          <Text>Chargement…</Text>
        </Center>
      ) : (
        <Stack spacing={4} pb={isEditor ? '120px' : '20px'}>
          {/* Score board */}
          <Box p={4} borderRadius="24px" bg="white" border="1px solid #ddd">
            <Flex justify="space-between" align="center">
              <Box textAlign="center" flex={1} position="relative">
                <Text textTransform="uppercase" fontSize="sm" color="#666">{match.teamA}</Text>
                <Box fontSize="5xl" fontWeight="black" color="white" bg={match.colorA} borderRadius="12px" py={2} px={3}>
                  {match.scoreA}
                </Box>
                <Box position="absolute" bottom="-28px" left="0" right="0">{getLeadingBadge('A')}</Box>
              </Box>
              <Box textAlign="center" flex={0.8}>
                <Text fontSize="lg" fontWeight="bold" color="#666">{formatSecs(displaySecs)}</Text>
                <Text fontSize="sm" color="#666" mt={1}>{periodLabels[match.period]}</Text>
              </Box>
              <Box textAlign="center" flex={1} position="relative">
                <Text textTransform="uppercase" fontSize="sm" color="#666">{match.teamB}</Text>
                <Box fontSize="5xl" fontWeight="black" color="white" bg={match.colorB} borderRadius="12px" py={2} px={3}>
                  {match.scoreB}
                </Box>
                <Box position="absolute" bottom="-28px" left="0" right="0">{getLeadingBadge('B')}</Box>
              </Box>
            </Flex>

            {legendsOpen && isEditor && (
              <Box mt={4} pt={4} borderTop="1px solid #eee">
                <Flex justify="space-between" gap={4}>
                  <VStack align="flex-start" spacing={1} flex={1}>
                    <Text fontSize="sm" fontWeight="bold" color="#1a1a1a">{match.teamA}</Text>
                    <HStack spacing={2}><Badge bg="white" borderWidth="2px" borderColor="#999">{labels.whiteCard}: {match.cardsA.White}</Badge></HStack>
                    <HStack spacing={2}><Badge bg="#ffeb3b" color="black">{labels.yellowCard}: {match.cardsA.Yellow}</Badge></HStack>
                    <HStack spacing={2}><Badge bg="#f44336" color="white">{labels.redCard}: {match.cardsA.Red}</Badge></HStack>
                  </VStack>
                  <VStack align="flex-start" spacing={1} flex={1}>
                    <Text fontSize="sm" fontWeight="bold" color="#1a1a1a">{match.teamB}</Text>
                    <HStack spacing={2}><Badge bg="white" borderWidth="2px" borderColor="#999">{labels.whiteCard}: {match.cardsB.White}</Badge></HStack>
                    <HStack spacing={2}><Badge bg="#ffeb3b" color="black">{labels.yellowCard}: {match.cardsB.Yellow}</Badge></HStack>
                    <HStack spacing={2}><Badge bg="#f44336" color="white">{labels.redCard}: {match.cardsB.Red}</Badge></HStack>
                  </VStack>
                </Flex>
              </Box>
            )}

            {(currentSideSuspensions('A').length > 0 || currentSideSuspensions('B').length > 0) && (
              <Flex mt={8} direction={{ base: 'column', md: 'row' }} gap={2}>
                <Box flex={1}>
                  {currentSideSuspensions('A').length > 0 && <Text fontSize="xs" color="gray.400">{labels.suspended}</Text>}
                  <HStack spacing={2} wrap="wrap">
                    {currentSideSuspensions('A').map((s) => renderSuspensionBadge(s, 'A'))}
                  </HStack>
                </Box>
                <Box flex={1}>
                  {currentSideSuspensions('B').length > 0 && <Text fontSize="xs" color="gray.400">{labels.suspended}</Text>}
                  <HStack spacing={2} wrap="wrap">
                    {currentSideSuspensions('B').map((s) => renderSuspensionBadge(s, 'B'))}
                  </HStack>
                </Box>
              </Flex>
            )}
          </Box>

          {/* Timer (editor) */}
          {isEditor && (
            <Box px={4} py={3} bg="white" borderRadius="20px" border="1px solid #ddd" minW={0}>
              <Flex align="center" justify="space-between" mb={3} gap={2} minW={0} flexWrap="wrap">
                <HStack spacing={1} minW={0} flex={1}>
                  {([0, 1, 2, 3] as const).map((period) => (
                    <Button
                      key={period}
                      size="xs"
                      variant={match.period === period ? 'solid' : 'outline'}
                      onClick={() => adjustPeriod(period)}
                      flex={1}
                      minW="0"
                    >
                      {periodLabels[period]}
                    </Button>
                  ))}
                </HStack>
                <HStack spacing={2} flexShrink={0}>
                  <Text fontSize="xs" color="#666" whiteSpace="nowrap">{labels.timer}</Text>
                  <Text fontWeight="black" color="#1a1a1a">{formatSecs(displaySecs)}</Text>
                </HStack>
              </Flex>
              <Progress value={currentProgress * 100} colorScheme="green" borderRadius="full" mb={3} />
              <Flex justify="space-between" align="center" gap={2} minW={0}>
                <Button size="sm" colorScheme="blue" onClick={handleTimerToggle} flex={1} minW={0}>
                  {match.timerRunning ? labels.stopped : labels.start}
                </Button>
                <Button size="sm" variant="outline" onClick={handleTimerReset} flex={1} minW={0}>
                  {labels.resetMatch}
                </Button>
              </Flex>
            </Box>
          )}

          {/* Timer (viewer) */}
          {!isEditor && (
            <Box px={4} py={3} bg="white" borderRadius="20px" border="1px solid #ddd">
              <Flex align="center" justify="space-between">
                <HStack spacing={2}>
                  <Text fontSize="xs" color="#666">{labels.timer}</Text>
                  <Text fontWeight="black" color="#1a1a1a">{formatSecs(displaySecs)}</Text>
                </HStack>
                <Text fontSize="sm" color="#666">{periodLabels[match.period]}</Text>
              </Flex>
              <Progress mt={3} value={currentProgress * 100} colorScheme="green" borderRadius="full" />
            </Box>
          )}

          {/* Score actions (editor) */}
          {isEditor && (
            <Box p={4} bg="white" borderRadius="20px" border="1px solid #ddd">
              <Text mb={3} fontWeight="bold" color="#1a1a1a">{labels.score}</Text>
              <Grid templateColumns="1fr 1fr" gap={3}>
                {(['A', 'B'] as const).map((side) => (
                  <Box key={side} bg="#f9f9f9" borderRadius="18px" p={2} border="1px solid #ddd" minW={0}>
                    <Text mb={2} textTransform="uppercase" fontWeight="bold" color="#1a1a1a" fontSize="sm">
                      {getTeamName(side)}
                    </Text>
                    <VStack spacing={1} w="full">
                      {SCORE_ACTIONS.map((action) => (
                        <Button key={action.key} w="full" size="xs" onClick={() => {
                          setScoreModalState({ team: side, actionKey: action.key, pts: action.pts, icon: action.icon, label: action.label });
                          setScoreModalPlayer('');
                          setScoreModalOpen(true);
                        }}>
                          {action.icon} {labels[`${action.key}Label`]}
                        </Button>
                      ))}
                    </VStack>
                    <Divider my={2} />
                    <VStack spacing={1} w="full">
                      {(['White', 'Yellow', 'Red'] as CardKey[]).map((cardKey) => {
                        const cardColors = { White: '#fff', Yellow: '#ffeb3b', Red: '#f44336' };
                        const cardTextColor = cardKey === 'Red' ? 'white' : 'black';
                        return (
                          <Button
                            key={cardKey}
                            w="full"
                            size="xs"
                            bg={cardColors[cardKey]}
                            border={cardKey === 'White' ? '2px solid #999' : 'none'}
                            color={cardTextColor}
                            onClick={() => {
                              setCardModalState({ team: side, cardKey });
                              setCardModalPlayer('');
                              setCardModalOpen(true);
                            }}
                            _hover={{ opacity: 0.8 }}
                          >
                            {cardKey === 'White' ? labels.whiteCard : cardKey === 'Yellow' ? labels.yellowCard : labels.redCard}
                          </Button>
                        );
                      })}
                    </VStack>
                  </Box>
                ))}
              </Grid>
              <Flex mt={4} wrap="wrap" gap={2}>
                <Button size="sm" onClick={() => {
                  if (!matchEvents.length) return;
                  reverseEvent(matchEvents[matchEvents.length - 1]);
                }}>
                  {labels.undo}
                </Button>
                {match.period === 0 && (
                  <Button size="sm" onClick={handleSecondHalf}>{labels.secondHalf}</Button>
                )}
                <Button size="sm" colorScheme="red" onClick={handleResetMatch}>{labels.resetMatch}</Button>
              </Flex>
            </Box>
          )}

          {/* Event log */}
          <Box p={4} bg="white" borderRadius="20px" maxH="260px" overflowY="auto" border="1px solid #ddd">
            <Text mb={3} fontWeight="bold" color="#1a1a1a">{labels.events}</Text>
            <VStack spacing={3} align="stretch">
              {matchEvents.map((event) => (
                <Box
                  key={event.id}
                  p={3}
                  bg="#f9f9f9"
                  borderRadius="16px"
                  border="1px solid #ddd"
                  cursor={isEditor ? 'pointer' : 'default'}
                  _hover={isEditor ? { bg: '#f0f0f0' } : undefined}
                  onClick={() => isEditor && setEditingEvent(event)}
                >
                  <Flex align="center" justify="space-between">
                    <Text fontSize="sm" color="#666">{event.time} · {event.team}</Text>
                    <Text fontSize="sm" color="#1a1a1a">{event.points !== null ? `+${event.points}` : event.cardKey}</Text>
                  </Flex>
                  <Text mt={1} fontWeight="bold" color="#1a1a1a">
                    {renderEventLabel(event)} {event.playerNo ? `#${event.playerNo}` : ''}
                  </Text>
                </Box>
              ))}
              <div ref={eventsEndRef} />
            </VStack>
          </Box>
        </Stack>
      )}

      {/* Fixed timer bar (editor) */}
      {isEditor && (
        <Box position="fixed" bottom={0} left={0} right={0} bg="white" py={3} px={3} borderTop="1px solid #ddd">
          <Flex align="center" justify="space-between" maxW="430px" mx="auto">
            <Button size="lg" colorScheme={match?.timerRunning ? 'red' : 'green'} onClick={handleTimerToggle} flex={1} mr={2}>
              {match?.timerRunning ? labels.stopped : labels.start}
            </Button>
            <Box textAlign="center" minW="80px">
              <Text fontWeight="black" color="#1a1a1a">{formatSecs(displaySecs)}</Text>
              <Text fontSize="xs" color="#666">{match?.timerRunning ? labels.playing : labels.stopped}</Text>
            </Box>
          </Flex>
        </Box>
      )}

      {/* Settings drawer */}
      <Drawer isOpen={settingsOpen} placement="bottom" onClose={() => setSettingsOpen(false)}>
        <DrawerOverlay />
        <DrawerContent bg="white" color="#1a1a1a" borderTop={`4px solid ${primaryTone}`}>
          <DrawerHeader color={primaryTone} borderBottom={`2px solid ${primaryTone}`}>{labels.settings}</DrawerHeader>
          <DrawerBody>
            <Stack spacing={4}>
              <Box>
                <Text mb={2} color="#1a1a1a">{labels.halfDuration}</Text>
                <HStack spacing={2} wrap="wrap">
                  {[20, 30, 35, 40, 45].map((value) => (
                    <Button key={value} size="sm" variant={match?.halfMins === value ? 'solid' : 'outline'} onClick={() => updateMatch({ halfMins: value })}>
                      {value}
                    </Button>
                  ))}
                </HStack>
              </Box>
              <Box>
                <Text mb={2} color="#1a1a1a">{labels.cardDuration}</Text>
                <HStack spacing={2}>
                  {[2, 5, 10, 15].map((value) => (
                    <Button key={value} size="sm" variant={match?.cardMins === value ? 'solid' : 'outline'} onClick={() => updateMatch({ cardMins: value })}>
                      {value}
                    </Button>
                  ))}
                </HStack>
              </Box>
              <Box>
                <Text mb={2} color="#1a1a1a">Couleurs des équipes</Text>
                <VStack spacing={3} align="stretch">
                  <Box p={3} bg="#f5f5f5" borderRadius="lg" border="1px solid #ddd">
                    <Text fontSize="sm" fontWeight="500" mb={2} color="#1a1a1a">{match?.teamA}</Text>
                    <TeamColorSelector value={match?.colorA || '#4299e1'} onChange={(color) => updateMatch({ colorA: color })} teamLabel={match?.teamA || 'Team A'} />
                  </Box>
                  <Box p={3} bg="#f5f5f5" borderRadius="lg" border="1px solid #ddd">
                    <Text fontSize="sm" fontWeight="500" mb={2} color="#1a1a1a">{match?.teamB}</Text>
                    <TeamColorSelector value={match?.colorB || '#ed8936'} onChange={(color) => updateMatch({ colorB: color })} teamLabel={match?.teamB || 'Team B'} />
                  </Box>
                </VStack>
              </Box>
              <Box p={3} bg="#f9f9f9" borderRadius="18px" border="1px solid #ddd">
                <Text fontWeight="bold" mb={2} color="#1a1a1a">{labels.saveCodes}</Text>
                <Text fontSize="sm" mb={1} color="#666">{labels.watchCode}: {match?.watcherCode}</Text>
                {isEditor && <Text fontSize="sm" color="#666">{labels.editorCode}: {match?.editorCode}</Text>}
                <Button mt={3} size="sm" onClick={() => {
                  const text = isEditor ? `${match?.watcherCode} ${match?.editorCode}` : match?.watcherCode;
                  navigator.clipboard.writeText(String(text));
                  toast({ title: labels.copied, status: 'success', duration: 1800, isClosable: true });
                }}>
                  {labels.copy}
                </Button>
              </Box>
            </Stack>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={() => setSettingsOpen(false)}>{labels.cancel}</Button>
            <Button colorScheme="blue" onClick={() => setSettingsOpen(false)}>{labels.confirm}</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Score modal */}
      <Drawer isOpen={scoreModalOpen} placement="bottom" onClose={() => setScoreModalOpen(false)}>
        <DrawerOverlay />
        <DrawerContent bg="white" color="#1a1a1a" borderTop={`4px solid ${primaryTone}`}>
          <DrawerHeader color={primaryTone} borderBottom={`2px solid ${primaryTone}`}>{scoreModalState.icon} {scoreModalState.label}</DrawerHeader>
          <DrawerBody>
            <Text mb={3} color="#1a1a1a">{getTeamName(scoreModalState.team)}</Text>
            <Text fontSize="xs" color="#666" mb={3}>{labels.player}</Text>
            <Input value={scoreModalPlayer} onChange={(e) => setScoreModalPlayer(e.target.value)} placeholder="#" />
          </DrawerBody>
          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={() => setScoreModalOpen(false)}>{labels.cancel}</Button>
            <Button colorScheme="green" onClick={() => {
              applyScore(scoreModalState.team, scoreModalState.actionKey, scoreModalState.pts, scoreModalPlayer || null);
              setScoreModalOpen(false);
            }}>
              {labels.confirm}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Card modal */}
      <Drawer isOpen={cardModalOpen} placement="bottom" onClose={() => setCardModalOpen(false)}>
        <DrawerOverlay />
        <DrawerContent bg="white" color="#1a1a1a" borderTop={`4px solid ${primaryTone}`}>
          <DrawerHeader color={primaryTone} borderBottom={`2px solid ${primaryTone}`}>
            {cardModalState.cardKey === 'White' ? labels.whiteCard : cardModalState.cardKey === 'Yellow' ? labels.yellowCard : labels.redCard}
          </DrawerHeader>
          <DrawerBody>
            <Text mb={3} color="#1a1a1a">{getTeamName(cardModalState.team)}</Text>
            <Text fontSize="xs" color="#666" mb={3}>{labels.player}</Text>
            <Input value={cardModalPlayer} onChange={(e) => setCardModalPlayer(e.target.value)} placeholder="#" />
          </DrawerBody>
          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={() => setCardModalOpen(false)}>{labels.cancel}</Button>
            <Button colorScheme="orange" onClick={() => {
              if (cardModalState.cardKey) {
                applyCard(cardModalState.team, cardModalState.cardKey, cardModalPlayer || null);
                setCardModalOpen(false);
              }
            }}>
              {labels.confirm}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Edit event drawer */}
      <Drawer isOpen={Boolean(editingEvent)} placement="bottom" onClose={() => setEditingEvent(null)}>
        <DrawerOverlay />
        <DrawerContent bg="white" color="#1a1a1a" borderTop={`4px solid ${primaryTone}`}>
          <DrawerHeader color={primaryTone} borderBottom={`2px solid ${primaryTone}`}>{labels.edit}</DrawerHeader>
          <DrawerBody>
            <Text mb={3} color="#1a1a1a">{editingEvent?.team} · {editingEvent?.time}</Text>
            {editingEvent?.type === 'score' ? (
              <Box>
                <Text mb={2} color="#1a1a1a">{labels.scoreEvent}</Text>
                <HStack spacing={2} wrap="wrap">
                  {SCORE_ACTIONS.map((action) => (
                    <Button key={action.key} size="sm" variant={action.key === editActionKey ? 'solid' : 'outline'} onClick={() => setEditActionKey(action.key)}>
                      {action.icon} {labels[`${action.key}Label`]}
                    </Button>
                  ))}
                </HStack>
                <Text mt={4} mb={2} color="#1a1a1a">{labels.player}</Text>
                <Input value={editPlayerNo} onChange={(e) => setEditPlayerNo(e.target.value)} placeholder="#" />
              </Box>
            ) : (
              <Box>
                <Text mb={2} color="#1a1a1a">{labels.cardEvent}</Text>
                <Text mb={2} color="#666">{editingEvent?.cardKey} card</Text>
                <Text mb={2} color="#1a1a1a">{labels.player}</Text>
                <Input value={editPlayerNo} onChange={(e) => setEditPlayerNo(e.target.value)} placeholder="#" />
              </Box>
            )}
          </DrawerBody>
          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={() => setEditingEvent(null)}>{labels.cancel}</Button>
            {(editingEvent?.type === 'score' || editingEvent?.type === 'card') && (
              <Button colorScheme="blue" mr={3} onClick={confirmEditEvent}>{labels.confirm}</Button>
            )}
            <Button colorScheme="red" variant="outline" onClick={() => editingEvent && reverseEvent(editingEvent)}>
              {labels.deleteEvent}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
};
