import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Home, X } from 'lucide-react';
import {
  advanceFromCapital,
  advanceFromNewspaper,
  advanceQuarter,
  chooseQuarterEvent,
  savePolicyDraft,
  answerInterview,
  canHostStartGame,
  castKingmakerVote,
  castPresidentVote,
  castVote,
  chooseDecision,
  chooseDirective,
  assignCabinetSeat,
  confirmCabinet,
  getScene,
  joinLobby,
  openBallot,
  proceedToInterview,
  publishNewspaper,
  resolveBudget,
  resolveCoupCountermove,
  resolveQuarterAsync,
  resolveVeto,
  setPolicySetting,
  setMicroPolicy,
  startGameWithRandomPresident,
  submitAnnualDecision,
  submitConfidentialAnswer,
  submitPolicyTextAsync,
  submitQuarterDecision,
  updateLobbySlot,
} from './game/engine';
import { createPolicyAiHook } from './services/ai';
import { getScrollResetKey } from './utils/scrollReset';
import { getSessionView, resolveMicroPolicyActor } from './utils/sessionView';
import useGameSession from './hooks/useGameSession';
import SetupScreen from './components/setup/SetupScreen';
import LobbyScene from './components/lobby/LobbyScene';
import RoomWaitScene from './components/lobby/RoomWaitScene';
import ParliamentScene from './components/parliament/ParliamentScene';
import InterviewScene from './components/interview/InterviewScene';
import NewspaperScene from './components/newspaper/NewspaperScene';
import ElectionNight from './components/election/ElectionNight';
import CollapseScene from './components/collapse/CollapseScene';
import CoupScene from './components/coup/CoupScene';
import AiAdvisorModal from './components/ui/AiAdvisorModal';
import GameHud from './components/ui/GameHud';
import HelpModal from './components/ui/HelpModal';
import MenuModal from './components/ui/MenuModal';

const CRT_KEY = 'kursu96:crt:v1';

function readCrtPreference() {
  try {
    return window.localStorage.getItem(CRT_KEY) !== 'off';
  } catch {
    return true;
  }
}

function FallbackScene({ onQuit }) {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-coal px-4 text-paper">
      <div className="paper-panel w-full max-w-lg p-6 text-center">
        <div className="kicker">Kayıp Kayıt</div>
        <h1 className="mt-2 font-serif text-3xl font-black leading-tight">Bu sahne açılamadı</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Kayıtlı oyunun bir bölümü eksik veya bozuk görünüyor. Ana menüye dönüp yeni bir kabine kurabilir veya kayıtlı kurulumla yeniden
          başlayabilirsiniz.
        </p>
        <button type="button" onClick={onQuit} className="btn-pixel btn-primary mx-auto mt-5 !py-3">
          <Home size={15} aria-hidden="true" /> Ana Menüye Dön
        </button>
      </div>
    </div>
  );
}

function ErrorToast({ message, onClose }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 z-[140] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 animate-cardIn border-[3px] border-ink bg-[#f6ddd6] px-3.5 py-3 text-ink shadow-pixel"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-brick" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="font-pixel text-[8px] uppercase tracking-wider text-brick">İşlem Uygulanamadı</div>
          <p className="mt-1 text-sm font-medium leading-snug text-ink/85">{message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-paper transition-colors hover:bg-white"
          aria-label="Uyarıyı kapat"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const { game, apply, applyAsync, startGame, startLobbyGame, quitToSetup, restartSameSetup, savedSetup, error, clearError, room, hostRoom, joinRoom, leaveRoom, requestJoinLobby, refreshRoomSnapshot } = useGameSession();
  const [helpOpen, setHelpOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiTab, setAiTab] = useState('policy');
  const [crtOn, setCrtOn] = useState(readCrtPreference);

  const anyModalOpen = helpOpen || menuOpen || aiOpen;
  const keyboardEnabled = !anyModalOpen;

  useEffect(() => {
    try {
      window.localStorage.setItem(CRT_KEY, crtOn ? 'on' : 'off');
    } catch {
      // yoksay
    }
  }, [crtOn]);

  useEffect(() => {
    if (!error) return undefined;
    const timer = window.setTimeout(() => clearError(), 6000);
    return () => window.clearTimeout(timer);
  }, [error, clearError]);

  // Yalnızca oyun veya gerçek faz değişiminde sayfayı yukarı al. Karar, oy,
  // mikro politika ve Realtime state_sync güncellemeleri kaydırmayı korur.
  const scrollKey = getScrollResetKey(game);
  useEffect(() => {
    // CSS'teki smooth kaydırma sahne geçişlerini geciktirmesin: anında başa dön.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [scrollKey]);

  const closeAllModals = useCallback(() => {
    setHelpOpen(false);
    setMenuOpen(false);
    setAiOpen(false);
  }, []);

  const handleStart = useCallback(
    (setup) => {
      closeAllModals();
      startGame(setup);
    },
    [closeAllModals, startGame],
  );

  const handleRestartSameSetup = useCallback(() => {
    closeAllModals();
    if (savedSetup) {
      restartSameSetup();
      return;
    }
    if (game) {
      startGame({
        countryId: game.countryId,
        playerCount: game.players.length,
        playerNames: game.players.map((player) => player.name),
      });
    }
  }, [closeAllModals, game, restartSameSetup, savedSetup, startGame]);

  const handleQuitToSetup = useCallback(() => {
    closeAllModals();
    quitToSetup();
  }, [closeAllModals, quitToSetup]);

  const openAi = useCallback((tab = 'policy') => {
    setAiTab(tab === 'wage' ? 'wage' : 'policy');
    setAiOpen(true);
  }, []);

  const { online, actorId, displayGame, waitingForPlayer: onlineWaitingForPlayer } = getSessionView(game, room);

  const handleBudget = useCallback((payload) => apply((state) => {
    if (online && !actorId) return state;
    return resolveBudget(state, payload, actorId);
  }), [apply, online, actorId]);
  const handlePolicy = useCallback((seatId, optionId) => apply((state) => {
    if (online && !actorId) return state;
    return setPolicySetting(state, seatId, optionId, actorId);
  }), [apply, online, actorId]);

  const handleMicroPolicy = useCallback((seatId, policyId, optionId, localActorId = null) => apply((state) => {
    const resolvedActor = resolveMicroPolicyActor({ online, actorId, localActorId, seatId, state });
    if (online && !resolvedActor) return state;
    return setMicroPolicy(state, resolvedActor, seatId, policyId, optionId);
  }), [apply, online, actorId]);
  const handleDirective = useCallback((directiveId) => apply((state) => {
    if (online && !actorId) return state;
    return chooseDirective(state, directiveId, actorId);
  }), [apply, online, actorId]);
  const handleUpdateLobbySlot = useCallback((slotId, patch) => apply((state) => {
    if (room?.code && room.role !== 'host') return state; // only host edits slots in online rooms
    return updateLobbySlot(state, slotId, patch);
  }), [apply, room?.code, room?.role]);
  const handleJoinLobby = useCallback((payload) => {
    if (room?.code && room.role === 'guest') {
      // Guest does not mutate its own local lobby; the join request goes to host via Realtime.
      return requestJoinLobby(payload);
    }
    return apply((state) => joinLobby(state, payload));
  }, [apply, room?.code, room?.role, requestJoinLobby]);
  const handleStartElection = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state; // only host can start/open the game
    if (state.phase === 'lobby' || state.phase === 'president_vote') return startGameWithRandomPresident(state);
    return state;
  }), [apply, room]);
  const handleCastPresidentVote = useCallback((voterId, candidateId) => apply((state) => {
    if (room?.code && voterId !== room?.playerId) return state; // online: only own vote (incl. host)
    return castPresidentVote(state, voterId, candidateId);
  }), [apply, room?.code, room?.playerId]);
  const handleAssignCabinet = useCallback((seatId, playerId) => apply((state) => {
    if (online && !actorId) return state;
    return assignCabinetSeat(state, seatId, playerId, actorId);
  }), [apply, online, actorId]);
  const handleConfirmCabinet = useCallback(() => apply((state) => {
    if (online && !actorId) return state;
    return confirmCabinet(state, actorId);
  }), [apply, online, actorId]);
  const handleSkipLobby = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    if (state.phase === 'lobby' || state.phase === 'president_vote') return startGameWithRandomPresident(state);
    return state;
  }), [apply, room]);
  const handlePresidentDecision = useCallback((optionId, localActorId = null) => apply((state) => {
    const resolvedActor = online ? actorId : (localActorId || state.seats?.president || null);
    if (!resolvedActor) return state;
    return submitAnnualDecision(state, resolvedActor, 'president', optionId);
  }), [apply, online, actorId]);
  const handleDecision = useCallback((optionId, seatId = null, localActorId = null) => apply((state) => {
    const resolvedActor = online ? actorId : localActorId;
    if (!resolvedActor) return state;
    if (seatId) return submitAnnualDecision(state, resolvedActor, seatId, optionId);
    return chooseDecision(state, optionId, online ? actorId : null);
  }), [apply, online, actorId]);
  const handleVote = useCallback((ballot) => apply((state) => {
    if (online && !actorId) return state;
    return castVote(state, ballot, actorId);
  }), [apply, online, actorId]);
  const handleVeto = useCallback((useVeto) => apply((state) => {
    if (online && !actorId) return state;
    return resolveVeto(state, useVeto, actorId);
  }), [apply, online, actorId]);
  const handleProceedToInterview = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    return proceedToInterview(state, { room });
  }), [apply, room]);
  const handleAnswer = useCallback((type) => apply((state) => {
    if (online) {
      if (!actorId) return state;
      if (state.interview?.mode === 'confidential') return submitConfidentialAnswer(state, actorId, type);
      return answerInterview(state, type, actorId);
    }
    return answerInterview(state, type);
  }), [apply, online, actorId]);
  const handlePublish = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    return publishNewspaper(state, { room });
  }), [apply, room]);
  const handleNewspaperAdvance = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    return advanceFromNewspaper(state, { room });
  }), [apply, room]);
  const handleOpenBallot = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    return openBallot(state, { room });
  }), [apply, room]);
  const handleCapitalContinue = useCallback(() => apply((state) => {
    if (!canHostStartGame(room)) return state;
    return advanceFromCapital(state, { room });
  }), [apply, room]);
  const handleKingmakerVote = useCallback((finalistId) => apply((state) => {
    if (online && !actorId) return state;
    return castKingmakerVote(state, finalistId, actorId);
  }), [apply, online, actorId]);
  const handleCoupCountermove = useCallback((moveId) => apply((state) => {
    if (online && !actorId) return state;
    return resolveCoupCountermove(state, { actorId, moveId });
  }), [apply, online, actorId]);
  const handleQuarterDecision = useCallback((stepId, optionId, localActorId = null) => apply((state) => {
    const resolvedActor = online ? actorId : localActorId;
    if (!resolvedActor) return state;
    return submitQuarterDecision(state, resolvedActor, stepId, optionId);
  }), [apply, online, actorId]);
  const handlePolicyText = useCallback(async (text, localActorId = null) => {
    const resolvedActor = online ? actorId : localActorId;
    if (!resolvedActor) return null;
    return applyAsync(async (state) => {
      const aiHook = createPolicyAiHook({
        countryId: state.countryId,
        year: state.year,
        quarter: state.quarterSession?.quarter ?? 1,
        indicators: state.indicators,
        powerThreshold: state.powerThreshold,
      });
      return submitPolicyTextAsync(state, resolvedActor, text, { aiHook });
    });
  }, [applyAsync, online, actorId]);
  const handleQuarterEvent = useCallback((optionId, localActorId = null) => apply((state) => {
    const resolvedActor = online ? actorId : localActorId;
    if (!resolvedActor) return state;
    return chooseQuarterEvent(state, resolvedActor, optionId);
  }), [apply, online, actorId]);

  const handleSavePolicyDraft = useCallback((text, localActorId = null) => apply((state) => {
    const resolvedActor = online ? actorId : localActorId;
    if (!resolvedActor) return state;
    return savePolicyDraft(state, resolvedActor, text);
  }), [apply, online, actorId]);

  const handleResolveQuarter = useCallback(async () => {
    if (room?.code && room.role !== 'host') return null;
    return applyAsync(async (state) => {
      const aiHook = createPolicyAiHook({
        countryId: state.countryId,
        year: state.year,
        quarter: state.quarterSession?.quarter ?? 1,
        indicators: state.indicators,
        powerThreshold: state.powerThreshold,
      });
      return resolveQuarterAsync(state, { aiHook });
    });
  }, [applyAsync, room?.code, room?.role]);
  const handleAdvanceQuarter = useCallback(() => apply((state) => {
    if (room?.code && room.role !== 'host') return state;
    return advanceQuarter(state);
  }), [apply, room?.code, room?.role]);

  let content;
  let scene = 'setup';

  if (onlineWaitingForPlayer) {
    scene = getScene(game.phase);
    content = <RoomWaitScene room={room} onLeave={leaveRoom} onRetry={refreshRoomSnapshot} />;
  } else if (!game) {
    if (room?.code && room.role === 'guest') {
      content = <RoomWaitScene room={room} onLeave={leaveRoom} onRetry={refreshRoomSnapshot} />;
    } else {
      content = <SetupScreen onStart={handleStart} onStartLobby={startLobbyGame} initialSetup={savedSetup} onOpenHelp={() => setHelpOpen(true)} room={room} onHostRoom={hostRoom} onJoinRoom={joinRoom} onLeaveRoom={leaveRoom} />;
    }
  } else {
    scene = getScene(game.phase);
    const missingData =
      (scene === 'interview' && !game.interview) ||
      (scene === 'newspaper' && !game.newspaper) ||
      (scene === 'election' && !game.election) ||
      (scene === 'collapse' && !game.collapse) ||
      (scene === 'coup' && !game.coup);

    if (missingData) {
      content = <FallbackScene onQuit={handleQuitToSetup} />;
    } else if (scene === 'lobby' || scene === 'president_election' || scene === 'cabinet_assign') {
      content = (
        <LobbyScene
          game={displayGame}
          room={room}
          localPlayerId={room?.playerId ?? null}
          onUpdateSlot={handleUpdateLobbySlot}
          onJoinLobby={handleJoinLobby}
          onStartElection={handleStartElection}
          onCastPresidentVote={handleCastPresidentVote}
          onAssignCabinet={handleAssignCabinet}
          onConfirmCabinet={handleConfirmCabinet}
          onSkip={handleSkipLobby}
        />
      );
    } else if (scene === 'parliament') {
      content = (
        <ParliamentScene
          game={displayGame}
          localPlayerId={online ? actorId : null}
          onBudget={handleBudget}
          onPolicy={handlePolicy}
          onDirective={handleDirective}
          onPresidentDecision={handlePresidentDecision}
          onDecision={handleDecision}
          onVote={handleVote}
          onVeto={handleVeto}
          onProceedInterview={handleProceedToInterview}
          onQuarterDecision={handleQuarterDecision}
          onPolicyText={handlePolicyText}
          onMicroPolicy={handleMicroPolicy}
          onResolveQuarter={handleResolveQuarter}
          onAdvanceQuarter={handleAdvanceQuarter}
          onQuarterEvent={handleQuarterEvent}
          onSavePolicyDraft={handleSavePolicyDraft}
          onOpenAi={openAi}
          keyboardEnabled={keyboardEnabled}
          isHost={!online || room?.role === 'host'}
          online={online}
        />
      );
    } else if (scene === 'interview') {
      content = (
        <InterviewScene
          game={displayGame}
          localPlayerId={online ? actorId : null}
          onAnswer={handleAnswer}
          onPublish={handlePublish}
          keyboardEnabled={keyboardEnabled}
        />
      );
    } else if (scene === 'newspaper') {
      content = <NewspaperScene game={displayGame} onAdvance={handleNewspaperAdvance} />;
    } else if (scene === 'coup') {
      content = (
        <CoupScene
          game={displayGame}
          localPlayerId={online ? actorId : null}
          onCountermove={handleCoupCountermove}
        />
      );
    } else if (scene === 'election') {
      content = (
        <ElectionNight
          game={displayGame}
          onOpenBallot={handleOpenBallot}
          onCapitalContinue={handleCapitalContinue}
          onKingmakerVote={handleKingmakerVote}
          onRestart={handleRestartSameSetup}
          onNewGame={handleQuitToSetup}
        />
      );
    } else if (scene === 'collapse') {
      content = <CollapseScene game={displayGame} onRestart={handleRestartSameSetup} onQuit={handleQuitToSetup} />;
    } else {
      content = <FallbackScene onQuit={handleQuitToSetup} />;
    }
  }

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-coal text-paper">
      {displayGame && scene !== 'setup' && (
        <GameHud
          game={displayGame}
          room={room}
          onHelp={() => setHelpOpen(true)}
          onAi={() => openAi('policy')}
          onMenu={() => setMenuOpen(true)}
          crtOn={crtOn}
          onToggleCrt={() => setCrtOn((value) => !value)}
        />
      )}

      {content}

      {crtOn && <div className="crt-overlay" aria-hidden="true" />}

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {displayGame && (
        <MenuModal
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          game={displayGame}
          onRestart={handleRestartSameSetup}
          onQuit={handleQuitToSetup}
        />
      )}

      {displayGame && (
        <AiAdvisorModal key={displayGame.id} open={aiOpen} onClose={() => setAiOpen(false)} game={displayGame} initialTab={aiTab} />
      )}

      <ErrorToast message={error} onClose={clearError} />
    </div>
  );
}
