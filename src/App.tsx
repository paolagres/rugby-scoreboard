import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Center,
  Text,
  VStack,
} from '@chakra-ui/react';
import { supabase } from './lib/supabase';
import { rowToMatch } from './lib/helpers';
import { Match, ThemeKey, Lang } from './types';
import { T, THEMES } from './constants';
import { HomeScreen } from './screens/HomeScreen';
import { CreateScreen } from './screens/CreateScreen';
import { AccessScreen } from './screens/AccessScreen';
import { MatchScreen } from './screens/MatchScreen';

type Screen = 'home' | 'create' | 'access' | 'match';

const periodKeys = ['period1', 'period2', 'periodProl', 'periodEnd'] as const;

const App = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [lang] = useState<Lang>('fr');
  const [theme, setTheme] = useState<ThemeKey>('pink');
  const [matches, setMatches] = useState<Match[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState(false);
  const [selectedAccessMatch, setSelectedAccessMatch] = useState<Match | null>(null);
  const [currentMatchId, setCurrentMatchId] = useState('');
  const [currentIsEditor, setCurrentIsEditor] = useState(false);
  const [seedMatch, setSeedMatch] = useState<Match | undefined>();

  const themeColors = THEMES[theme];
  const labels = T[lang];
  const hasSupabaseConfig = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

  const periodLabels: Record<number, string> = {
    0: labels[periodKeys[0]],
    1: labels[periodKeys[1]],
    2: labels[periodKeys[2]],
    3: labels[periodKeys[3]],
  };

  useEffect(() => {
    loadMatches();
    const interval = window.setInterval(loadMatches, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const loadMatches = async () => {
    setLoadingList(true);
    const { data, error } = await supabase.from('matches').select('*').order('created_at', { ascending: false });
    setLoadingList(false);
    if (error) {
      console.error(error);
      setListError(true);
      return;
    }
    setListError(false);
    setMatches(data?.map(rowToMatch) ?? []);
  };

  const handleDeleteMatch = async (id: string) => {
    await supabase.from('matches').delete().eq('id', id);
    await loadMatches();
  };

  const openMatchAccess = (match: Match) => {
    setSelectedAccessMatch(match);
    setScreen('access');
  };

  const handleMatchCreated = (match: Match, matchId: string) => {
    setSeedMatch(match);
    setCurrentMatchId(matchId);
    setCurrentIsEditor(true);
    setScreen('match');
    loadMatches();
  };

  const handleAccessGranted = (match: Match, isEditor: boolean) => {
    setCurrentMatchId(match.id);
    setCurrentIsEditor(isEditor);
    setSeedMatch(match);
    setScreen('match');
  };

  return (
    <Box minH="100vh" px={3} py={3} bg="#f5f5f5" color="#1a1a1a">
      <Box mx="auto" maxW="430px">
        {!hasSupabaseConfig && (
          <VStack spacing={6} align="stretch" minH="100vh" justify="center">
            <Center>
              <Text fontSize="4xl" fontWeight="black" letterSpacing="wider" color="gray.300">
                RUGBY LIVE
              </Text>
            </Center>
            <Box p={6} bg="white" borderRadius="24px" textAlign="center" border="1px solid #ddd">
              <Text fontSize="lg" mb={4} color="#1a1a1a">Welcome to Rugby Live!</Text>
              <Text mb={6} color="#666">To get started, you need to set up Supabase:</Text>
              <VStack spacing={3} align="stretch">
                <Text fontSize="sm" textAlign="left">1. Create a Supabase project at <Text as="span" color="blue.600">supabase.com</Text></Text>
                <Text fontSize="sm" textAlign="left">2. Copy your project URL and anon key</Text>
                <Text fontSize="sm" textAlign="left">3. Update the <code>.env</code> file in this project</Text>
                <Text fontSize="sm" textAlign="left">4. Create the <code>matches</code> table (see README.md)</Text>
              </VStack>
              <Button mt={6} colorScheme="teal" onClick={() => window.location.reload()}>
                I've set up Supabase - Refresh
              </Button>
            </Box>
          </VStack>
        )}

        {hasSupabaseConfig && (
          <VStack spacing={4} align="stretch">
            {screen === 'home' && (
              <HomeScreen
                matches={matches}
                loadingList={loadingList}
                listError={listError}
                labels={labels}
                theme={theme}
                primaryTone={themeColors.P}
                lightTone={themeColors.L}
                midTone={themeColors.mid}
                periodLabels={periodLabels}
                onCreateClick={() => setScreen('create')}
                onThemeClick={setTheme}
                onOpenMatch={openMatchAccess}
                onDeleteMatch={handleDeleteMatch}
              />
            )}

            {screen === 'create' && (
              <CreateScreen
                labels={labels}
                primaryTone={themeColors.P}
                midTone={themeColors.mid}
                onBack={() => setScreen('home')}
                onMatchCreated={handleMatchCreated}
              />
            )}

            {screen === 'access' && (
              <AccessScreen
                selectedMatch={selectedAccessMatch}
                labels={labels}
                primaryTone={themeColors.P}
                midTone={themeColors.mid}
                onBack={() => setScreen('home')}
                onAccessGranted={handleAccessGranted}
              />
            )}

            {screen === 'match' && (
              <MatchScreen
                matchId={currentMatchId}
                isEditor={currentIsEditor}
                seedMatch={seedMatch}
                labels={labels}
                primaryTone={themeColors.P}
                lightTone={themeColors.L}
                midTone={themeColors.mid}
                periodLabels={periodLabels}
                onBack={() => setScreen('home')}
              />
            )}
          </VStack>
        )}
      </Box>
    </Box>
  );
};

export default App;
