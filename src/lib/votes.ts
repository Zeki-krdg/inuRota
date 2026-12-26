import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const LOCAL_VOTES_KEY = 'nereyegit_local_votes';

type LocalVoteMap = Record<string, boolean>;

export interface VoteSummary {
  helpful: number;
  notHelpful: number;
  userVote: boolean | null;
}

interface VoteRow {
  user_id: string;
  is_helpful: boolean;
}

async function readLocalVotes(): Promise<LocalVoteMap> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_VOTES_KEY);
    return raw ? (JSON.parse(raw) as LocalVoteMap) : {};
  } catch {
    return {};
  }
}

async function writeLocalVote(procedureId: number, value: boolean | null): Promise<void> {
  const current = await readLocalVotes();
  const next: LocalVoteMap = { ...current };
  const key = String(procedureId);
  if (value === null) {
    delete next[key];
  } else {
    next[key] = value;
  }
  await AsyncStorage.setItem(LOCAL_VOTES_KEY, JSON.stringify(next));
}

export async function loadVoteSummary(
  procedureId: number,
  userId: string | null
): Promise<VoteSummary> {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('procedure_votes')
      .select('user_id, is_helpful')
      .eq('procedure_id', procedureId);

    if (!error && data) {
      const rows = data as VoteRow[];
      let helpful = 0;
      let notHelpful = 0;
      let userVote: boolean | null = null;

      for (const row of rows) {
        if (row.is_helpful) helpful += 1;
        else notHelpful += 1;
        if (userId && row.user_id === userId) {
          userVote = row.is_helpful;
        }
      }
      return { helpful, notHelpful, userVote };
    }
  }

  // Supabase tablosu henuz olusturulmamissa telefonda saklanan yerel oyu goster.
  const local = await readLocalVotes();
  const key = String(procedureId);
  if (typeof local[key] === 'boolean') {
    return {
      helpful: local[key] ? 1 : 0,
      notHelpful: local[key] ? 0 : 1,
      userVote: local[key],
    };
  }
  return { helpful: 0, notHelpful: 0, userVote: null };
}

export async function submitVote(
  procedureId: number,
  userId: string | null,
  isHelpful: boolean,
  currentVote: boolean | null
): Promise<VoteSummary> {
  const nextVote = currentVote === isHelpful ? null : isHelpful;

  if (isSupabaseConfigured && userId) {
    if (nextVote === null) {
      const { error } = await supabase
        .from('procedure_votes')
        .delete()
        .eq('procedure_id', procedureId)
        .eq('user_id', userId);

      if (!error) {
        return loadVoteSummary(procedureId, userId);
      }
    } else {
      const { error } = await supabase.from('procedure_votes').upsert(
        {
          procedure_id: procedureId,
          user_id: userId,
          is_helpful: nextVote,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'procedure_id,user_id' }
      );

      if (!error) {
        return loadVoteSummary(procedureId, userId);
      }
    }
  }

  await writeLocalVote(procedureId, nextVote);
  return {
    helpful: nextVote === true ? 1 : 0,
    notHelpful: nextVote === false ? 1 : 0,
    userVote: nextVote,
  };
}
