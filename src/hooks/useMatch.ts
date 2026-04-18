import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Match } from '../types';
import { calcSecs, matchToRow, rowToMatch } from '../lib/helpers';

export const useMatch = (
  matchId: string,
  isEditor: boolean,
  seedData?: Match
) => {
  const [match, setMatch] = useState<Match | null>(seedData ?? null);
  const [loading, setLoading] = useState<boolean>(!Boolean(seedData));
  const [fetchError, setFetchError] = useState<boolean>(false);
  const [concurrentEditors, setConcurrentEditors] = useState<boolean>(false);
  const [displaySecs, setDisplaySecs] = useState<number>(seedData ? calcSecs(seedData) : 0);

  useEffect(() => {
    if (!matchId) {
      setLoading(false);
      return;
    }
    if (seedData) {
      setMatch(seedData);
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError(false);
    supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error(error);
          setFetchError(true);
          setLoading(false);
          return;
        }
        if (data) {
          setMatch(rowToMatch(data));
        }
        setLoading(false);
      });
  }, [matchId, seedData]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      if (!match) {
        return;
      }
      setDisplaySecs(calcSecs(match));
    }, 500);
    return () => window.clearInterval(tick);
  }, [match]);

  useEffect(() => {
    if (!matchId || isEditor) {
      return;
    }
    const channel = supabase
      .channel(`match-${matchId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'matches', filter: `id=eq.${matchId}` },
        (payload) => {
          if (payload.new) {
            setMatch(rowToMatch(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId, isEditor]);

  useEffect(() => {
    if (!matchId || !isEditor) {
      return;
    }
    const presenceChannel = supabase.channel(`match-presence-${matchId}`, {
      config: { presence: { key: `editor-${Math.random().toString(36).slice(2, 8)}` } }
    });
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const editorCount = Object.keys(state).length;
        setConcurrentEditors(editorCount > 1);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({ role: 'editor' });
        }
      });

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, [matchId, isEditor]);

  const save = async (nextMatch: Match, previousMatch: Match): Promise<boolean> => {
    if (!matchId) {
      return false;
    }
    const { error } = await supabase.from('matches').update(matchToRow(nextMatch)).eq('id', matchId);
    if (error) {
      console.error(error);
      setMatch(previousMatch);
      return false;
    }
    return true;
  };

  return { match, setMatch, loading, fetchError, concurrentEditors, displaySecs, save };
};
