import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { GeneticMaterialView } from './components/GeneticMaterialView';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { QuizView } from './components/QuizView';
import { SheetsDatabaseView } from './components/SheetsDatabaseView';
import { StemProjectLkpdView } from './components/StemProjectLkpdView';
import { VirtualLabView } from './components/VirtualLabView';
import { BIO_HIERARCHY_NODES } from './data/learningContent';
import { googleSignIn, initAuth, logout } from './services/googleAuth';
import {
  AppView,
  LkpdData,
  SavedLabRecord,
  StemMissionState,
} from './types/genetics';

const STORAGE_KEY = 'genolab_stem_smp9_state_v1';

const DEFAULT_LKPD: LkpdData = {
  studentName: '',
  studentClass: 'IX',
  groupName: '',
  records: [],
  answers: {
    science: '',
    technology: '',
    engineering: '',
    mathematics: '',
    conclusion: '',
  },
};

const DEFAULT_MISSION: StemMissionState = {
  completed: false,
  generationCount: 0,
  bestEliteRatio: 0,
  selectedP1Id: 'var-a',
  selectedP2Id: 'var-b',
  f1CrossDone: false,
  f2CrossDone: false,
  mathVerified: false,
};

interface PersistedState {
  exploredNodes: string[];
  lkpd: LkpdData;
  mission: StemMissionState;
  bestQuizScore: number | null;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        exploredNodes: ['cell'],
        lkpd: DEFAULT_LKPD,
        mission: DEFAULT_MISSION,
        bestQuizScore: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      exploredNodes: Array.isArray(parsed.exploredNodes)
        ? parsed.exploredNodes
        : ['cell'],
      lkpd: parsed.lkpd ?? DEFAULT_LKPD,
      mission: parsed.mission ?? DEFAULT_MISSION,
      bestQuizScore:
        typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : null,
    };
  } catch {
    return {
      exploredNodes: ['cell'],
      lkpd: DEFAULT_LKPD,
      mission: DEFAULT_MISSION,
      bestQuizScore: null,
    };
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [persisted, setPersisted] = useState<PersistedState>(() =>
    loadPersistedState()
  );

  // Google Workspace Auth state (access token held strictly in memory)
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] =
    useState<string>('');

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [persisted]);

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan akun Google. Pastikan pop-up diizinkan.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setSelectedSpreadsheetId('');
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreNode = (nodeId: string) => {
    setPersisted((prev) => {
      if (prev.exploredNodes.includes(nodeId)) return prev;
      return {
        ...prev,
        exploredNodes: [...prev.exploredNodes, nodeId],
      };
    });
  };

  const handleSaveRecord = (record: SavedLabRecord) => {
    setPersisted((prev) => ({
      ...prev,
      lkpd: {
        ...prev.lkpd,
        records: [record, ...prev.lkpd.records],
      },
    }));
  };

  const handleRemoveRecord = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      lkpd: {
        ...prev.lkpd,
        records: prev.lkpd.records.filter((r) => r.id !== id),
      },
    }));
  };

  const handleResetAllProgress = () => {
    const fresh: PersistedState = {
      exploredNodes: ['cell'],
      lkpd: DEFAULT_LKPD,
      mission: DEFAULT_MISSION,
      bestQuizScore: null,
    };
    setPersisted(fresh);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#07090E] text-slate-100">
      <Navbar activeView={activeView} onNavigate={handleNavigate} />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            exploredNodesCount={persisted.exploredNodes.length}
            totalNodesCount={BIO_HIERARCHY_NODES.length}
            savedRecordsCount={persisted.lkpd.records.length}
            missionCompleted={persisted.mission.completed}
            bestQuizScore={persisted.bestQuizScore}
            sheetsConnected={Boolean(accessToken)}
          />
        )}

        {activeView === 'material' && (
          <GeneticMaterialView
            exploredNodes={persisted.exploredNodes}
            onExploreNode={handleExploreNode}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'lab' && (
          <VirtualLabView onSaveToLkpd={handleSaveRecord} />
        )}

        {activeView === 'stem-lkpd' && (
          <StemProjectLkpdView
            mission={persisted.mission}
            onUpdateMission={(next) =>
              setPersisted((prev) => ({ ...prev, mission: next }))
            }
            lkpd={persisted.lkpd}
            onUpdateLkpd={(next) =>
              setPersisted((prev) => ({ ...prev, lkpd: next }))
            }
            onSaveRecord={handleSaveRecord}
            onRemoveRecord={handleRemoveRecord}
            onOpenDatabase={() => handleNavigate('database')}
          />
        )}

        {activeView === 'quiz' && (
          <QuizView
            bestScore={persisted.bestQuizScore}
            onCompleteQuiz={(score) =>
              setPersisted((prev) => ({
                ...prev,
                bestQuizScore:
                  prev.bestQuizScore === null
                    ? score
                    : Math.max(prev.bestQuizScore, score),
              }))
            }
            onOpenDatabase={() => handleNavigate('database')}
          />
        )}

        {activeView === 'database' && (
          <SheetsDatabaseView
            user={user}
            accessToken={accessToken}
            authError={authError}
            isLoggingIn={isLoggingIn}
            onSignIn={handleGoogleSignIn}
            onSignOut={handleGoogleSignOut}
            lkpd={persisted.lkpd}
            onUpdateLkpd={(next) =>
              setPersisted((prev) => ({ ...prev, lkpd: next }))
            }
            exploredNodesCount={persisted.exploredNodes.length}
            totalNodesCount={BIO_HIERARCHY_NODES.length}
            mission={persisted.mission}
            bestQuizScore={persisted.bestQuizScore}
            selectedSpreadsheetId={selectedSpreadsheetId}
            onSelectSpreadsheetId={setSelectedSpreadsheetId}
          />
        )}
      </div>

      {/* Clean, quiet footer with real student action */}
      <footer className="no-print border-t border-[#1E293B] bg-[#07090E]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-6 py-5 text-xs text-slate-400 sm:flex-row sm:items-center lg:px-10">
          <span>
            GenoLab STEM · Media Pembelajaran Interaktif Sistem Pewarisan Sifat Kelas 9 SMP
          </span>
          <button
            type="button"
            onClick={handleResetAllProgress}
            className="text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline"
          >
            Atur Ulang Data Belajar Lokal
          </button>
        </div>
      </footer>
    </div>
  );
}
