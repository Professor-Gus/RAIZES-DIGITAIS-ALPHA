import React, { useMemo, useState } from "react";
import {
  PixelChipIcon,
  PixelLeafIcon,
  PixelLoader,
  PixelPlayIcon,
  PixelResetIcon,
  PixelTreeIcon,
} from "../components/PixelIcons";
import { PIXEL_RUN_UNITS } from "./constants";
import {
  computeIndividualRanking,
  computeUnitStandings,
} from "./ranking";
import {
  PixelRunCharacterId,
  PixelRunMatchRecord,
  PixelRunPlayerBestRecord,
  PixelRunUnit,
} from "./types";

interface PixelRunLeaderboardScreenProps {
  players: PixelRunPlayerBestRecord[];
  matches: PixelRunMatchRecord[];
  isLoading: boolean;
  isConnected: boolean;
  syncError: string | null;
  activePlayerKey: string | null;
  onRefresh: () => void;
  onPlayNow: () => void;
  onBack: () => void;
}

function renderMedalBadge(rank: number) {
  if (rank === 1) {
    return (
      <span
        className="inline-flex items-center justify-center w-8 h-8 bg-[#FACC15] text-[#022B1D] border-2 border-white font-display font-bold text-xs shadow-[0_2px_0_#78350F] shrink-0"
        title="1º Lugar — Medalha de Ouro"
      >
        1º
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        className="inline-flex items-center justify-center w-8 h-8 bg-[#E2E8F0] text-[#022B1D] border-2 border-white font-display font-bold text-xs shadow-[0_2px_0_#334155] shrink-0"
        title="2º Lugar — Medalha de Prata"
      >
        2º
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        className="inline-flex items-center justify-center w-8 h-8 bg-[#F97316] text-[#022B1D] border-2 border-white font-display font-bold text-xs shadow-[0_2px_0_#7C2D12] shrink-0"
        title="3º Lugar — Medalha de Bronze"
      >
        3º
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 bg-[#022B1D] text-emerald-100 border-2 border-[#168447] font-display font-bold text-xs shrink-0">
      {rank}º
    </span>
  );
}

function getMedalLabel(rank: number): string | null {
  if (rank === 1) return "OURO";
  if (rank === 2) return "PRATA";
  if (rank === 3) return "BRONZE";
  return null;
}

export default function PixelRunLeaderboardScreen({
  players,
  matches,
  isLoading,
  isConnected,
  syncError,
  activePlayerKey,
  onRefresh,
  onPlayNow,
  onBack,
}: PixelRunLeaderboardScreenProps) {
  const [activeTab, setActiveTab] = useState<"players" | "units">("players");
  const [unitFilter, setUnitFilter] = useState<PixelRunUnit | "ALL">("ALL");
  const [characterFilter, setCharacterFilter] = useState<
    PixelRunCharacterId | "ALL"
  >("ALL");

  const individualRanking = useMemo(
    () =>
      computeIndividualRanking(players, matches, {
        unit: unitFilter,
        characterId: characterFilter,
      }),
    [players, matches, unitFilter, characterFilter]
  );

  const unitStandings = useMemo(
    () => computeUnitStandings(players),
    [players]
  );

  const maxUnitScore = useMemo(
    () =>
      Math.max(
        1,
        ...unitStandings.map((u) => u.totalAccumulatedScore)
      ),
    [unitStandings]
  );

  return (
    <div className="relative z-10 flex flex-col gap-5 animate-fade-in">
      {/* Header Title + Shared DB Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-[3px] border-[#168447] pb-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-display text-[#00D9FF] uppercase">
            <PixelTreeIcon className="w-4 h-4 shrink-0" />
            <span>Competição Interunidades · Firebase Firestore</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#A3FF12] uppercase tracking-wider text-glow-emerald">
            PLACAR GERAL PIXEL RUN
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            className="pixel-btn min-h-[40px] px-3.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5"
          >
            <PixelResetIcon className="w-4 h-4 shrink-0" />
            <span>Atualizar</span>
          </button>

          <button
            type="button"
            onClick={onPlayNow}
            className="pixel-btn-primary min-h-[40px] px-4 py-2 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] border-2 border-[#A3FF12] font-display font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5"
          >
            <PixelPlayIcon className="w-4 h-4 shrink-0" />
            <span>JOGAR</span>
          </button>
        </div>
      </div>

      {/* Honest Database Sync Warning if Disconnected */}
      {(!isConnected || syncError) && (
        <div
          role="status"
          className="bg-[#451A03]/90 border-2 border-[#F59E0B] text-amber-100 px-4 py-3 text-xs sm:text-sm font-sans"
        >
          <strong className="text-[#FACC15]">Aviso de sincronização:</strong>{" "}
          {syncError ||
            "Não foi possível conectar ao banco de dados compartilhado neste momento. Verifique sua conexão e tente atualizar."}
        </div>
      )}

      {/* Two Required Tabs: ABA 1 – MELHORES JOGADORES | ABA 2 – UNIDADES */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("players")}
          className={`pixel-btn flex-1 sm:flex-none min-h-[46px] px-5 py-2.5 border-[3px] font-display font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "players"
              ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
              : "bg-[#022B1D] text-white border-[#168447] hover:border-[#00D9FF] hover:text-[#00D9FF]"
          }`}
        >
          <PixelLeafIcon className="w-4 h-4 shrink-0" />
          <span>MELHORES JOGADORES</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("units")}
          className={`pixel-btn flex-1 sm:flex-none min-h-[46px] px-5 py-2.5 border-[3px] font-display font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "units"
              ? "bg-[#00D9FF] text-[#022B1D] border-white"
              : "bg-[#022B1D] text-white border-[#168447] hover:border-[#39E75F] hover:text-[#A3FF12]"
          }`}
        >
          <PixelChipIcon className="w-4 h-4 shrink-0" />
          <span>UNIDADES</span>
        </button>
      </div>

      {/* Loading Indicator */}
      {isLoading ? (
        <div className="py-12 flex items-center justify-center bg-[#011a11]/70 border-2 border-[#168447]">
          <PixelLoader label="Carregando placar compartilhado..." />
        </div>
      ) : activeTab === "players" ? (
        /* ============================================================
           ABA 1 – MELHORES JOGADORES (RANKING INDIVIDUAL)
           ============================================================ */
        <div className="space-y-4">
          {/* Filters Bar: Unidade + Personagem */}
          <div className="bg-[#064E32]/45 border-2 border-[#168447] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-display text-[#00D9FF] uppercase mr-1">
                Unidade:
              </span>
              <button
                type="button"
                onClick={() => setUnitFilter("ALL")}
                className={`px-2.5 py-1.5 border text-[11px] font-display font-bold uppercase cursor-pointer ${
                  unitFilter === "ALL"
                    ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                    : "bg-[#022B1D] text-emerald-100 border-[#168447] hover:border-[#00D9FF]"
                }`}
              >
                Todas
              </button>
              {PIXEL_RUN_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnitFilter(u.id)}
                  className={`px-2.5 py-1.5 border text-[11px] font-display font-bold uppercase cursor-pointer ${
                    unitFilter === u.id
                      ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                      : "bg-[#022B1D] text-emerald-100 border-[#168447] hover:border-[#00D9FF]"
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-display text-[#A3FF12] uppercase mr-1">
                Personagem:
              </span>
              {(["ALL", "wit", "maker"] as const).map((charOpt) => (
                <button
                  key={charOpt}
                  type="button"
                  onClick={() => setCharacterFilter(charOpt)}
                  className={`px-2.5 py-1.5 border text-[11px] font-display font-bold uppercase cursor-pointer ${
                    characterFilter === charOpt
                      ? "bg-[#00D9FF] text-[#022B1D] border-white"
                      : "bg-[#022B1D] text-emerald-100 border-[#168447] hover:border-[#A3FF12]"
                  }`}
                >
                  {charOpt === "ALL"
                    ? "Todos"
                    : charOpt === "wit"
                    ? "WIT"
                    : "MAKER"}
                </button>
              ))}
            </div>
          </div>

          {/* Individual Rankings Table / Cards */}
          {individualRanking.length === 0 ? (
            <div className="bg-[#011a11]/75 border-2 border-[#168447] p-8 text-center space-y-2">
              <p className="font-display font-bold text-base text-[#A3FF12] uppercase">
                Nenhuma partida registrada para este filtro
              </p>
              <p className="text-xs sm:text-sm text-emerald-100/80 font-sans">
                Quando os professores concluírem partidas no Pixel Run, os
                resultados reais aparecerão aqui automaticamente.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {individualRanking.map((entry) => {
                const isTop3 = entry.rank <= 3;
                const medalLabel = getMedalLabel(entry.rank);
                const isSelf = activePlayerKey === entry.playerId;
                const isWitChar = entry.characterId === "wit";

                return (
                  <div
                    key={`${entry.playerId}_${entry.characterId}`}
                    className={`p-3 sm:p-3.5 border-2 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                      entry.rank === 1
                        ? "bg-[#064E32]/85 border-[#FACC15] shadow-[0_0_16px_rgba(250,204,21,0.18)]"
                        : entry.rank === 2
                        ? "bg-[#064E32]/70 border-[#E2E8F0]"
                        : entry.rank === 3
                        ? "bg-[#064E32]/65 border-[#F97316]"
                        : isSelf
                        ? "bg-[#064E32]/60 border-[#00D9FF]"
                        : "bg-[#022B1D]/90 border-[#168447]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderMedalBadge(entry.rank)}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-sm sm:text-base text-white truncate">
                            {entry.participantName}
                          </span>
                          {medalLabel && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-display font-bold uppercase ${
                                entry.rank === 1
                                  ? "bg-[#FACC15] text-[#022B1D]"
                                  : entry.rank === 2
                                  ? "bg-[#E2E8F0] text-[#022B1D]"
                                  : "bg-[#F97316] text-[#022B1D]"
                              }`}
                            >
                              {medalLabel}
                            </span>
                          )}
                          {isSelf && (
                            <span className="px-1.5 py-0.5 text-[10px] font-display font-bold uppercase bg-[#00D9FF] text-[#022B1D]">
                              VOCÊ
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-emerald-100/80 mt-0.5">
                          <span className="text-[#39E75F] font-semibold">
                            {entry.unit}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-display font-bold uppercase ${
                              isWitChar ? "text-[#00D9FF]" : "text-[#A3FF12]"
                            }`}
                          >
                            {isWitChar ? "WIT" : "MAKER"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 font-display tabular-nums ml-auto">
                      <div className="text-right">
                        <span className="text-[10px] text-emerald-200/70 uppercase block">
                          Distância
                        </span>
                        <span className="text-sm sm:text-base font-bold text-[#00D9FF]">
                          {entry.distanceMeters} m
                        </span>
                      </div>
                      <div className="text-right min-w-[72px]">
                        <span className="text-[10px] text-emerald-200/70 uppercase block">
                          Pontuação
                        </span>
                        <span
                          className={`text-base sm:text-lg font-bold ${
                            isTop3 ? "text-[#A3FF12]" : "text-white"
                          }`}
                        >
                          {entry.score}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ============================================================
           ABA 2 – RANKING POR UNIDADE (SOMA DAS MELHORES PONTUAÇÕES)
           ============================================================ */
        <div className="space-y-3">
          <div className="bg-[#064E32]/45 border-2 border-[#00D9FF] px-4 py-2.5 text-xs text-emerald-100/90 font-sans">
            Critério oficial: <strong className="text-[#A3FF12]">soma dos melhores resultados individuais</strong>{" "}
            de cada participante pertencente à unidade (1 melhor pontuação por professor).
          </div>

          <div className="grid grid-cols-1 gap-3">
            {unitStandings.map((unitRow) => {
              const unitMeta = PIXEL_RUN_UNITS.find(
                (u) => u.id === unitRow.unit
              );
              const barPct =
                unitRow.totalAccumulatedScore > 0
                  ? Math.max(
                      6,
                      Math.round(
                        (unitRow.totalAccumulatedScore / maxUnitScore) * 100
                      )
                    )
                  : 0;
              const medalLabel = getMedalLabel(unitRow.rank);

              return (
                <div
                  key={unitRow.unit}
                  className={`p-4 border-[3px] space-y-3 ${
                    unitRow.rank === 1 && unitRow.totalAccumulatedScore > 0
                      ? "bg-[#064E32]/85 border-[#FACC15] shadow-[0_0_18px_rgba(250,204,21,0.2)]"
                      : "bg-[#022B1D]/90 border-[#39E75F]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {renderMedalBadge(unitRow.rank)}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3
                            className="font-display font-bold text-lg sm:text-xl uppercase tracking-wide"
                            style={{ color: unitMeta?.accentHex || "#A3FF12" }}
                          >
                            {unitRow.unit}
                          </h3>
                          {medalLabel && unitRow.totalAccumulatedScore > 0 && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-display font-bold uppercase ${
                                unitRow.rank === 1
                                  ? "bg-[#FACC15] text-[#022B1D]"
                                  : unitRow.rank === 2
                                  ? "bg-[#E2E8F0] text-[#022B1D]"
                                  : "bg-[#F97316] text-[#022B1D]"
                              }`}
                            >
                              {medalLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-emerald-100/80 font-sans">
                          {unitRow.participantCount === 0
                            ? "Nenhum participante pontuou ainda"
                            : `${unitRow.participantCount} ${
                                unitRow.participantCount === 1
                                  ? "participante"
                                  : "participantes"
                              }${
                                unitRow.bestIndividualPlayerName
                                  ? ` · Destaque: ${unitRow.bestIndividualPlayerName}`
                                  : ""
                              }`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-display tabular-nums">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-emerald-200/75 uppercase block">
                          Participantes
                        </span>
                        <span className="text-base sm:text-lg font-bold text-white">
                          {unitRow.participantCount}
                        </span>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-emerald-200/75 uppercase block">
                          Melhor Individual
                        </span>
                        <span className="text-base sm:text-lg font-bold text-[#00D9FF]">
                          {unitRow.bestIndividualScore}
                        </span>
                      </div>
                      <div className="text-left sm:text-right min-w-[90px]">
                        <span className="text-[10px] text-emerald-200/75 uppercase block">
                          Pontuação Acumulada
                        </span>
                        <span className="text-xl sm:text-2xl font-bold text-[#A3FF12]">
                          {unitRow.totalAccumulatedScore}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stepped Pixel Comparison Bar */}
                  <div className="w-full h-3 bg-[#011a11] border border-[#168447] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: unitMeta?.accentHex || "#39E75F",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t-2 border-[#168447]">
        <button
          type="button"
          onClick={onPlayNow}
          className="pixel-btn-primary min-h-[44px] px-7 py-2.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-xs sm:text-sm uppercase cursor-pointer"
        >
          NOVA PARTIDA
        </button>

        <button
          type="button"
          onClick={onBack}
          className="pixel-btn min-h-[44px] px-6 py-2.5 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#39E75F] text-white hover:text-[#A3FF12] font-display font-bold text-xs sm:text-sm uppercase cursor-pointer"
        >
          VOLTAR AO INÍCIO
        </button>
      </div>
    </div>
  );
}
