import React, { useState } from "react";
import {
  PixelArrowRightIcon,
  PixelCheckIcon,
  PixelChipIcon,
  PixelLeafIcon,
  PixelPlayIcon,
} from "../components/PixelIcons";
import { PIXEL_RUN_CHARACTERS, PIXEL_RUN_UNITS } from "./constants";
import PixelRunCharacterSprite from "./PixelRunCharacterSprite";
import { validateParticipantInput } from "./ranking";
import {
  PixelRunCharacterId,
  PixelRunParticipantProfile,
  PixelRunUnit,
} from "./types";

interface PixelRunIdentifyScreenProps {
  initialProfile: PixelRunParticipantProfile | null;
  onConfirm: (profile: PixelRunParticipantProfile) => void;
  onOpenLeaderboard: () => void;
  onBackToTitle: () => void;
  onBackToApp: () => void;
}

export default function PixelRunIdentifyScreen({
  initialProfile,
  onConfirm,
  onOpenLeaderboard,
  onBackToTitle,
  onBackToApp,
}: PixelRunIdentifyScreenProps) {
  const [name, setName] = useState<string>(
    initialProfile?.participantName || ""
  );
  const [unit, setUnit] = useState<PixelRunUnit | "">(
    initialProfile?.unit || ""
  );
  const [characterId, setCharacterId] = useState<PixelRunCharacterId | null>(
    initialProfile?.characterId || null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateParticipantInput({ name, unit, characterId });
    if (!validation.valid || !validation.profile) {
      setErrorMsg(
        validation.error || "Preencha todos os campos obrigatórios."
      );
      return;
    }
    setErrorMsg(null);
    onConfirm(validation.profile);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-10 flex flex-col gap-5 animate-fade-in"
      noValidate
    >
      <div className="text-center space-y-1.5">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#A3FF12] uppercase tracking-wider text-glow-emerald">
          Identificação do Participante
        </h2>
        <p className="text-xs sm:text-sm text-emerald-100/90 font-sans">
          Informe seu nome, escolha sua unidade e selecione{" "}
          <strong className="text-[#00D9FF]">WIT</strong> ou{" "}
          <strong className="text-[#A3FF12]">MAKER</strong> para pontuar no
          placar geral.
        </p>
      </div>

      {/* Step 1 & 2: Nome / Apelido + Unidade */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-5xl mx-auto w-full">
        {/* Name Input Box */}
        <div className="lg:col-span-5 bg-[#064E32]/50 border-[3px] border-[#39E75F] p-4 shadow-[0_0_0_2px_#022B1D,0_4px_0_#011a11] flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <label
              htmlFor="pixel-run-participant-name"
              className="flex items-center gap-2 font-display font-bold text-sm text-[#A3FF12] uppercase tracking-wider"
            >
              <PixelLeafIcon className="w-4 h-4 shrink-0" />
              <span>1. Nome ou Apelido *</span>
            </label>
            <p className="text-xs text-emerald-100/80 font-sans">
              Como você aparecerá no ranking dos professores.
            </p>
          </div>

          <input
            id="pixel-run-participant-name"
            type="text"
            value={name}
            maxLength={40}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Ex: Prof. Gustavo"
            className="w-full min-h-[48px] bg-[#022B1D] border-[3px] border-[#00D9FF] focus:border-[#A3FF12] outline-none px-3.5 py-2.5 text-white placeholder:text-emerald-200/45 font-sans text-sm sm:text-base shadow-[inset_0_2px_0_#011a11]"
            required
          />
        </div>

        {/* Unit Selection Grid (4 Official Units) */}
        <div className="lg:col-span-7 bg-[#064E32]/50 border-[3px] border-[#00D9FF] p-4 shadow-[0_0_0_2px_#022B1D,0_4px_0_#011a11] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-display font-bold text-sm text-[#00D9FF] uppercase tracking-wider">
              <PixelChipIcon className="w-4 h-4 shrink-0" />
              <span>2. Unidade Participante *</span>
            </span>
            <span className="text-[11px] font-display text-emerald-200/80 uppercase">
              Obrigatório
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PIXEL_RUN_UNITS.map((u) => {
              const selected = unit === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUnit(u.id);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  aria-pressed={selected}
                  className={`pixel-btn min-h-[46px] px-3.5 py-2.5 border-2 font-display font-bold text-xs sm:text-sm uppercase tracking-wider cursor-pointer flex items-center justify-between gap-2 text-left transition-colors ${
                    selected
                      ? "bg-[#168447] text-[#A3FF12] border-[#A3FF12] shadow-[0_0_16px_rgba(163,255,18,0.3)]"
                      : "bg-[#022B1D] text-white border-[#39E75F]/65 hover:border-[#00D9FF] hover:text-[#00D9FF]"
                  }`}
                >
                  <span className="truncate">{u.label}</span>
                  {selected && (
                    <PixelCheckIcon className="w-4 h-4 text-[#A3FF12] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 3: Character Selection (WIT & MAKER Official Sprites Preserved) */}
      <div className="max-w-5xl mx-auto w-full space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="font-display font-bold text-sm text-white uppercase tracking-wider">
            3. Escolha seu Personagem *{" "}
            <span className="text-emerald-200/75 font-sans font-normal normal-case text-xs">
              (livre escolha independente da unidade)
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PIXEL_RUN_CHARACTERS.map((char) => {
            const isWit = char.id === "wit";
            const isSelected = characterId === char.id;
            return (
              <div
                key={char.id}
                onClick={() => {
                  setCharacterId(char.id);
                  if (errorMsg) setErrorMsg(null);
                }}
                className={`relative p-4 sm:p-5 flex flex-col items-center text-center gap-3.5 border-[3px] cursor-pointer transition-all ${
                  isSelected
                    ? isWit
                      ? "bg-[#064E32]/90 border-[#A3FF12] shadow-[0_0_0_2px_#022B1D,0_6px_0_#011a11,0_0_28px_rgba(57,231,95,0.45)]"
                      : "bg-[#0C4A6E]/85 border-[#00D9FF] shadow-[0_0_0_2px_#041E30,0_6px_0_#011a11,0_0_28px_rgba(0,217,255,0.45)]"
                    : isWit
                    ? "bg-[#033A24]/80 border-[#39E75F]/65 hover:border-[#A3FF12] shadow-[0_0_0_2px_#022B1D,0_6px_0_#011a11]"
                    : "bg-[#082F49]/75 border-[#00D9FF]/60 hover:border-[#38BDF8] shadow-[0_0_0_2px_#041E30,0_6px_0_#011a11]"
                }`}
              >
                <span
                  className={`absolute top-0 left-0 w-3 h-3 ${
                    isWit ? "bg-[#A3FF12]" : "bg-[#00D9FF]"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`absolute top-0 right-0 w-3 h-3 ${
                    isWit ? "bg-[#39E75F]" : "bg-[#38BDF8]"
                  }`}
                  aria-hidden="true"
                />

                <div
                  className={`flex items-center gap-2 text-xs font-display ${
                    isWit ? "text-emerald-100/85" : "text-sky-100/85"
                  }`}
                >
                  <span>{char.badgeText}</span>
                  <span aria-hidden="true">·</span>
                  <span className={isWit ? "text-[#A3FF12]" : "text-[#00D9FF]"}>
                    {char.role}
                  </span>
                </div>

                {/* Official Character Image Showcase */}
                <div
                  className={`w-full py-3 px-4 min-h-[200px] sm:min-h-[224px] border-2 flex items-center justify-center ${
                    isWit
                      ? "bg-[#022B1D]/90 border-[#168447]"
                      : "bg-[#041E30]/90 border-[#0284C7]"
                  }`}
                >
                  <PixelRunCharacterSprite
                    character={char}
                    action="idle"
                    size="card"
                  />
                </div>

                <div className="space-y-1">
                  <h3
                    className={`font-display font-bold text-2xl uppercase tracking-wider ${
                      isWit ? "text-[#A3FF12]" : "text-[#00D9FF]"
                    }`}
                    style={{
                      textShadow: isWit
                        ? "2px 2px 0 #022B1D"
                        : "2px 2px 0 #041E30",
                    }}
                  >
                    {char.name}
                  </h3>
                  <p
                    className={`text-xs font-sans leading-relaxed max-w-xs mx-auto ${
                      isWit ? "text-emerald-50/90" : "text-sky-50/90"
                    }`}
                  >
                    {char.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCharacterId(char.id);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  aria-pressed={isSelected}
                  className={`w-full min-h-[44px] px-5 py-2.5 font-display font-bold text-sm uppercase tracking-wider border-[3px] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap leading-none ${
                    isSelected
                      ? isWit
                        ? "pixel-btn-primary bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] border-white"
                        : "pixel-btn bg-gradient-to-b from-[#38BDF8] to-[#00D9FF] text-[#041E30] border-white"
                      : isWit
                      ? "pixel-btn bg-[#022B1D] hover:bg-[#064E32] text-[#A3FF12] hover:text-white border-[#39E75F]"
                      : "pixel-btn bg-[#041E30] hover:bg-[#075985] text-[#38BDF8] hover:text-white border-[#00D9FF]"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <PixelCheckIcon className="w-4 h-4 shrink-0" />
                      <span>PERSONAGEM SELECIONADO</span>
                    </>
                  ) : (
                    <>
                      <PixelPlayIcon className="w-4 h-4 shrink-0" />
                      <span>ESCOLHER {char.name}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inline Validation Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="max-w-5xl mx-auto w-full bg-[#450A0A]/90 border-2 border-[#EF4444] text-white px-4 py-3 font-sans text-xs sm:text-sm text-center"
        >
          {errorMsg}
        </div>
      )}

      {/* Primary Submit & Navigation Bar */}
      <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="submit"
          className="pixel-btn-primary w-full sm:w-auto min-h-[52px] px-9 py-3 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-base sm:text-lg uppercase tracking-wider border-[3px] border-[#A3FF12] cursor-pointer flex items-center justify-center gap-2.5 whitespace-nowrap leading-none"
        >
          <PixelPlayIcon className="w-5 h-5 shrink-0" />
          <span>ENTRAR NA PISTA</span>
          <PixelArrowRightIcon className="w-5 h-5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="pixel-btn w-full sm:w-auto min-h-[48px] px-6 py-2.5 bg-[#064E32] hover:bg-[#168447] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display font-bold text-xs sm:text-sm uppercase cursor-pointer whitespace-nowrap"
        >
          VER PLACAR GERAL
        </button>

        <button
          type="button"
          onClick={onBackToTitle}
          className="pixel-btn min-h-[46px] px-5 py-2.5 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#39E75F] text-emerald-100 hover:text-[#A3FF12] font-display font-bold text-xs uppercase cursor-pointer"
        >
          TELA DO JOGO
        </button>

        <button
          type="button"
          onClick={onBackToApp}
          className="pixel-btn min-h-[46px] px-5 py-2.5 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#168447] text-emerald-100/85 hover:text-white font-display font-bold text-xs uppercase cursor-pointer"
        >
          VOLTAR AO INÍCIO
        </button>
      </div>
    </form>
  );
}
