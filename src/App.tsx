import React, { useState, useEffect, useRef } from "react";
import { 
  AlertTriangle,
  Database,
  ExternalLink,
  Lock,
  Minimize,
  RefreshCw,
  Sliders,
  Smartphone,
  Tablet,
} from "lucide-react";
import { Trigger } from "./types";
import BioVines from "./components/BioVines";
import EcoDrones from "./components/EcoDrones";
import TayaPortrait, { TAYA_SCENE_SRC, TayaVisualState } from "./components/TayaPortrait";
import { BIOME_DEFINITIONS, BiomeId, detectTriggerTopicIcon } from "./components/BiomeConfig";
import BiomeScenePixel from "./components/BiomeScenePixel";
import PixelRunModule from "./pixelRun/PixelRunModule";
import {
  PixelAntennaIcon,
  PixelArrowRightIcon,
  PixelBinocularsIcon,
  PixelCactusIcon,
  PixelCheckIcon,
  PixelChipIcon,
  PixelComputerIcon,
  PixelDroneIcon,
  PixelEyeIcon,
  PixelFullscreenIcon,
  PixelGamepadIcon,
  PixelGearIcon,
  PixelLeafIcon,
  PixelLoader,
  PixelMangroveIcon,
  PixelMicIcon,
  PixelMicOffIcon,
  PixelPawIcon,
  PixelPineIcon,
  PixelPlayIcon,
  PixelResetIcon,
  PixelSendIcon,
  PixelShieldIcon,
  PixelSpeechIcon,
  PixelTrashIcon,
  PixelTreeIcon,
  PixelUploadIcon,
  PixelVolumeOffIcon,
  PixelVolumeOnIcon,
  PixelWaterIcon,
} from "./components/PixelIcons";

interface CustomQuestion {
  id: string;
  phrase: string;
  videoUrl: string;
  videoName: string;
}

export type VideoQualityPreference = "hd1080" | "hd720" | "large" | "medium" | "auto";

// Helper to extract YouTube Video ID from any format (standard, short, embed, shorts)
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = trimmed.match(regExp);
  if (match && match[1]) {
    return match[1];
  }
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function isYouTubeUrl(url: string): boolean {
  return Boolean(getYouTubeVideoId(url));
}

// Official Raízes Digitais transparent PNG logo
export const RAIZES_LOGO_SRC = "/assets/aistudio/Emblema_Pixelado_Ra_zes_Digitais__1__fe025e1f.png";

// Centralized versioned configuration for Taya videos and voice triggers
export const VIDEO_CONFIG_VERSION = "v_raizes_videos_2026_12";

export const LEGACY_VIDEO_URLS = new Set<string>([
  "https://youtu.be/GwhjqwYkk6o",
  "https://youtu.be/a2DdGyCoDXo",
  "https://youtu.be/jvl4hMASLOE",
  "https://youtu.be/knwVJy_ZmTY",
  "https://youtu.be/VSUPE4BhvIg",
]);

export const DEFAULT_INTRO_URL = "https://youtu.be/mbxuh2R3s94";
export const DEFAULT_INTRO_NAME = "Intro 1 — Apresentação Inicial";
export const DEFAULT_INTRO2_URL = "https://youtu.be/1ktTEYsfvvg";
export const DEFAULT_INTRO2_NAME = "Intro 2 — Preparação para a Experiência";

export const DEFAULT_QUESTIONS: CustomQuestion[] = [
  {
    id: "trigger_drone",
    phrase: "Como os drones ajudam a proteger a floresta?",
    videoUrl: "https://youtu.be/4q1fdsR_6ys",
    videoName: "Drone",
  },
  {
    id: "trigger_cameras",
    phrase: "Para que servem as câmeras inteligentes?",
    videoUrl: "https://youtu.be/_CNss-Vm7xI",
    videoName: "Câmeras Inteligentes",
  },
  {
    id: "trigger_sensores",
    phrase: "Como funciona o sensor térmico?",
    videoUrl: "https://youtu.be/UnmMNKCEcwE",
    videoName: "Sensores Térmicos",
  },
  {
    id: "trigger_placa_solar",
    phrase: "Por que as placas solares são importantes na Amazônia?",
    videoUrl: "https://youtu.be/jd5efVw33TQ",
    videoName: "Placa Solar",
  },
];

const STOP_WORDS_PT = new Set([
  "como", "para", "que", "por", "porque", "os", "as", "o", "a", "na", "no", "em", "de", "do", "da", "sao", "um", "uma"
]);

export function getFuzzyMatchScore(input: string, targetPhrase: string): number {
  if (!input || !targetPhrase) return 0;

  const cleanString = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const inputClean = cleanString(input);
  const targetClean = cleanString(targetPhrase);

  if (!inputClean || !targetClean) return 0;

  if (inputClean === targetClean) return 1.0;

  if (inputClean.includes(targetClean)) {
    return 0.95;
  }

  if (
    targetClean.includes(inputClean) &&
    inputClean.length >= Math.max(12, Math.floor(targetClean.length * 0.55))
  ) {
    return 0.92;
  }

  const inputWords = inputClean.split(/\s+/).filter((w) => w.length > 1);
  const targetWords = targetClean.split(/\s+/).filter((w) => w.length > 1);

  if (inputWords.length === 0 || targetWords.length === 0) return 0;

  let totalWeight = 0;
  let matchedWeight = 0;

  for (const tWord of targetWords) {
    const weight = STOP_WORDS_PT.has(tWord) ? 0.25 : 1.0;
    totalWeight += weight;

    const matched = inputWords.some((iWord) => {
      if (iWord === tWord) return true;
      const minLen = Math.min(tWord.length, iWord.length);
      if (minLen >= 4) {
        return tWord.substring(0, 4) === iWord.substring(0, 4);
      }
      return false;
    });

    if (matched) {
      matchedWeight += weight;
    }
  }

  return totalWeight > 0 ? matchedWeight / totalWeight : 0;
}

export function matchQuestionByVoice(
  input: string,
  configuredQuestions: CustomQuestion[]
): { id: string; phrase: string; videoUrl: string; score: number } | null {
  let best: { id: string; phrase: string; videoUrl: string; score: number } | null = null;
  for (const q of configuredQuestions) {
    if (!q.videoUrl) continue;
    const score = getFuzzyMatchScore(input, q.phrase);
    if (!best || score > best.score) {
      best = { id: q.id, phrase: q.phrase, videoUrl: q.videoUrl, score };
    }
  }
  return best;
}

export default function App() {
  // Navigation: state to change between the interactive screen "chat" and "settings"
  const [activeTab, setActiveTab] = useState<"chat" | "settings">("chat");
  // Independent Pixel Run mini-game view toggle (does not auto-start Taya videos)
  const [showPixelRun, setShowPixelRun] = useState<boolean>(false);

  // Dynamic Questions List State - Gravado diretamente no código para persistência fixa em qualquer dispositivo
  const [questions, setQuestions] = useState<CustomQuestion[]>(() => {
    try {
      const savedVersion = localStorage.getItem("eco_questions_version");

      if (savedVersion === VIDEO_CONFIG_VERSION) {
        const saved = localStorage.getItem("eco_custom_questions");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            !parsed.some((q: any) => LEGACY_VIDEO_URLS.has(String(q?.videoUrl || "").trim()))
          ) {
            return parsed;
          }
        }
      }

      // Atualiza e fixa imediatamente os 6 vídeos e 4 frases oficiais
      localStorage.setItem("eco_questions_version", VIDEO_CONFIG_VERSION);
      localStorage.setItem("eco_custom_questions", JSON.stringify(DEFAULT_QUESTIONS));
      localStorage.setItem("eco_intro_url", DEFAULT_INTRO_URL);
      localStorage.setItem("eco_intro_name", DEFAULT_INTRO_NAME);
      localStorage.setItem("eco_intro2_url", DEFAULT_INTRO2_URL);
      localStorage.setItem("eco_intro2_name", DEFAULT_INTRO2_NAME);
      localStorage.removeItem("eco_used_trigger_ids");
      return DEFAULT_QUESTIONS;
    } catch (e) {
      console.error("Failed to load eco_custom_questions:", e);
    }

    return DEFAULT_QUESTIONS;
  });

  // URLs for video playback (YouTube link, web URL, or local file)
  const [introUrl, setIntroUrl] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("eco_intro_url");
      if (saved && !saved.startsWith("blob:") && !LEGACY_VIDEO_URLS.has(saved.trim())) {
        return saved;
      }
      localStorage.setItem("eco_intro_url", DEFAULT_INTRO_URL);
    } catch (_) {}
    return DEFAULT_INTRO_URL;
  });
  const [introName, setIntroName] = useState(() => {
    try {
      const saved = localStorage.getItem("eco_intro_name");
      if (saved && !saved.includes("GwhjqwYkk6o")) return saved;
      localStorage.setItem("eco_intro_name", DEFAULT_INTRO_NAME);
    } catch (_) {}
    return DEFAULT_INTRO_NAME;
  });

  const [intro2Url, setIntro2Url] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("eco_intro2_url");
      if (saved && !saved.startsWith("blob:") && !LEGACY_VIDEO_URLS.has(saved.trim())) {
        return saved;
      }
      localStorage.setItem("eco_intro2_url", DEFAULT_INTRO2_URL);
    } catch (_) {}
    return DEFAULT_INTRO2_URL;
  });
  const [intro2Name, setIntro2Name] = useState(() => {
    try {
      const saved = localStorage.getItem("eco_intro2_name");
      if (saved && !saved.includes("GwhjqwYkk6o")) return saved;
      localStorage.setItem("eco_intro2_name", DEFAULT_INTRO2_NAME);
    } catch (_) {}
    return DEFAULT_INTRO2_NAME;
  });

  // Experience stage enforces the mandatory flow: intro1 -> intro1_ended -> intro2 -> ready
  const [experienceStage, setExperienceStage] = useState<"intro1" | "intro1_ended" | "intro2" | "ready">("intro1");

  // Active slot corresponds to "intro", "intro2", or any question id
  const [activeVideoSlot, setActiveVideoSlot] = useState<string>("intro");
  const [ytReloadKey, setYtReloadKey] = useState<number>(0);
  const ytInitialMuteRef = useRef<boolean>(false);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);

  // Chat conversation state
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastSpeechDetected, setLastSpeechDetected] = useState<string>("");
  const [realtimeSpeech, setRealtimeSpeech] = useState<string>("");
  const [speechError, setSpeechError] = useState("");
  const [aiResponseText, setAiResponseText] = useState<string>(
    "Canal pronto. Clique no microfone ou digite abaixo para falar um dos comandos configurados."
  );

  // Playback settings
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPlayError, setVideoPlayError] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [showReplayPrompt, setShowReplayPrompt] = useState(false);
  const [viewedSlots, setViewedSlots] = useState<string[]>([]);
  const [videoFinished, setVideoFinished] = useState<boolean>(false);
  // Welcome screen starts first; Intro 1 only begins after the user clicks "FALAR COM TAYA"
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  // Advanced Microphone & Audio States (for 100% Mobile & Desktop Compatibility)
  const [isRecordingMedia, setIsRecordingMedia] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [recordingDuration, setRecordingDuration] = useState<number>(0);
  const [micPermission, setMicPermission] = useState<"unknown" | "granted" | "denied" | "prompt" | "unsupported">("unknown");
  const [showMicModal, setShowMicModal] = useState<boolean>(false);
  const [preferredSpeechEngine, setPreferredSpeechEngine] = useState<"auto" | "gemini" | "native">(() => {
    const saved = localStorage.getItem("eco_speech_engine");
    if (saved === "gemini" || saved === "native" || saved === "auto") return saved;
    return "auto";
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recordingIntervalRef = useRef<any>(null);
  const autoStopTimeoutRef = useRef<any>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  // Mobile, Tablet & Fullscreen States
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  const [isTablet, setIsTablet] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 768 && window.innerWidth <= 1024;
    }
    return false;
  });

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const [mobileFullscreenAuto, setMobileFullscreenAuto] = useState<boolean>(() => {
    const saved = localStorage.getItem("eco_mobile_fullscreen_auto");
    return saved !== null ? saved === "true" : true;
  });

  const [videoFit, setVideoFit] = useState<"contain" | "cover">(() => {
    const saved = localStorage.getItem("eco_video_fit");
    if (saved === "contain" || saved === "cover") return saved;
    // Padrão: Enquadramento proporcional original sem cortes ou distorções
    return "contain";
  });

  // Biome visual theme identity (preserves all triggers, videos, and settings across biomes)
  const [selectedBiome, setSelectedBiome] = useState<BiomeId>(() => {
    try {
      const saved = localStorage.getItem("eco_selected_biome");
      if (
        saved === "manguezal" ||
        saved === "amazonia" ||
        saved === "taiga" ||
        saved === "caatinga" ||
        saved === "pantanal"
      ) {
        return saved;
      }
    } catch (_) {}
    return "manguezal";
  });

  useEffect(() => {
    try {
      localStorage.setItem("eco_selected_biome", selectedBiome);
    } catch (_) {}
  }, [selectedBiome]);

  const activeBiome =
    BIOME_DEFINITIONS.find((b) => b.id === selectedBiome) || BIOME_DEFINITIONS[0];

  const renderBiomeIcon = (id: BiomeId, className = "w-4 h-4 shrink-0") => {
    switch (id) {
      case "amazonia":
        return <PixelTreeIcon className={className} />;
      case "taiga":
        return <PixelPineIcon className={className} />;
      case "caatinga":
        return <PixelCactusIcon className={className} />;
      case "pantanal":
        return <PixelWaterIcon className={className} />;
      case "manguezal":
      default:
        return <PixelMangroveIcon className={className} />;
    }
  };

  const renderTriggerTopicIcon = (phrase: string, className = "w-5 h-5 shrink-0") => {
    const topic = detectTriggerTopicIcon(phrase);
    switch (topic) {
      case "tech":
        return <PixelChipIcon className={className} />;
      case "fauna":
        return <PixelPawIcon className={className} />;
      case "preserve":
        return <PixelShieldIcon className={className} />;
      case "water":
        return <PixelWaterIcon className={className} />;
      case "flora":
        return <PixelMangroveIcon className={className} />;
      default:
        return <PixelBinocularsIcon className={className} />;
    }
  };

  const openPixelRun = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
    }
    setIsListening(false);
    setShowPixelRun(true);
  };

  const renderPixelRunCard = () => (
    <div className="relative bg-[#022B1D]/95 pixel-panel p-4 flex flex-col justify-between gap-3 text-left h-full">
      <span className="absolute top-0 left-0 w-2.5 h-2.5 bg-[#39E75F]" aria-hidden="true" />
      <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[#00D9FF]" aria-hidden="true" />
      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-[#00D9FF]" aria-hidden="true" />
      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#A3FF12]" aria-hidden="true" />

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 text-[10px] font-display text-[#39E75F] uppercase">
          <span>Mini Game</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#A3FF12]">8/16-bit</span>
        </div>
        <h2
          className="font-display font-bold text-xl sm:text-2xl text-white uppercase tracking-wide leading-none"
          style={{ textShadow: "2px 2px 0 #022B1D" }}
        >
          PIXEL <span className="text-[#A3FF12]">RUN</span>
        </h2>
      </div>

      {/* Official Pixel Run Cover Art (WIT, Maker, Brazilian Fauna, Drones & Tech) */}
      <div className="w-full aspect-[3/4] border-2 border-[#39E75F] bg-[#011a11] overflow-hidden flex items-center justify-center">
        <img
          src="/assets/aistudio/9b8d1555-297e-47f8-8d48-d9f6bc53c543_27e19f27.png"
          alt="Capa oficial do mini game Pixel Run Raízes Digitais com WIT e Maker na floresta tecnológica"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain pixel-art block"
        />
      </div>

      <p className="text-xs text-emerald-50/90 font-sans leading-relaxed">
        Corra pela floresta digital com <strong className="text-[#00D9FF]">WIT</strong> e{" "}
        <strong className="text-[#A3FF12]">Maker</strong> desviando de drones e obstáculos.
      </p>

      <button
        type="button"
        onClick={openPixelRun}
        className="pixel-btn w-full min-h-[46px] px-4 py-2.5 bg-[#39E75F] hover:bg-[#A3FF12] text-[#022B1D] font-display font-bold text-sm sm:text-base uppercase tracking-wider border-2 border-[#A3FF12] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap leading-none"
      >
        <PixelPlayIcon className="w-4 h-4 shrink-0" />
        <span>JOGAR</span>
        <PixelArrowRightIcon className="w-4 h-4 shrink-0" />
      </button>
    </div>
  );

  // Quality Configuration States (1080p, 720p, 480p, 360p, auto)
  const [preferredVideoQuality, setPreferredVideoQuality] = useState<VideoQualityPreference>(() => {
    const saved = localStorage.getItem("eco_video_quality");
    if (saved === "hd1080" || saved === "hd720" || saved === "large" || saved === "medium" || saved === "auto") {
      return saved as VideoQualityPreference;
    }
    return "hd1080";
  });

  const preferredVideoQualityRef = useRef<VideoQualityPreference>(preferredVideoQuality);

  useEffect(() => {
    preferredVideoQualityRef.current = preferredVideoQuality;
    localStorage.setItem("eco_video_quality", preferredVideoQuality);
  }, [preferredVideoQuality]);

  // Extension Module: Force 1080p Only Lock Extension ("Extensão 1080p Only")
  const [force1080pOnly, setForce1080pOnly] = useState<boolean>(() => {
    const saved = localStorage.getItem("eco_force_1080p_only");
    return saved !== null ? saved === "true" : true;
  });

  useEffect(() => {
    localStorage.setItem("eco_force_1080p_only", String(force1080pOnly));
    if (force1080pOnly) {
      setPreferredVideoQuality("hd1080");
    }
  }, [force1080pOnly]);

  // Active Extension Watcher: Intercepts playback and locks resolution to 1080p continuously
  useEffect(() => {
    if (!force1080pOnly || !hasStarted || videoFinished) return;
    const interval = setInterval(() => {
      enforceYtQuality("hd1080");
    }, 1200);
    return () => clearInterval(interval);
  }, [force1080pOnly, hasStarted, videoFinished, activeVideoSlot]);

  useEffect(() => {
    localStorage.setItem("eco_video_fit", videoFit);
  }, [videoFit]);

  useEffect(() => {
    localStorage.setItem("eco_mobile_fullscreen_auto", String(mobileFullscreenAuto));
  }, [mobileFullscreenAuto]);

  useEffect(() => {
    localStorage.setItem("eco_speech_engine", preferredSpeechEngine);
  }, [preferredSpeechEngine]);

  // Check initial microphone permission status if supported by the browser
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.permissions && (navigator.permissions as any).query) {
      try {
        navigator.permissions.query({ name: "microphone" as PermissionName })
          .then((status) => {
            setMicPermission(status.state as any);
            status.onchange = () => {
              setMicPermission(status.state as any);
            };
          })
          .catch(() => {
            setMicPermission("unknown");
          });
      } catch (_) {
        setMicPermission("unknown");
      }
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setIsMobile(w < 768);
      setIsTablet(w >= 768 && w <= 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, [isFullscreen]);

  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  // Automatic Fullscreen Management:
  // "Quando o vídeo começar a ferramenta por si só deve colocar o vídeo em tela cheia e depois que terminar voltar para mostrar os gatilhos que podem ser usados, mas sempre depois de uma pergunta o vídeo deve começar em tela cheia"
  const enterFullscreenAuto = async () => {
    setIsFullscreen(true);
    try {
      const targetEl = !videoFinishedRef.current && videoContainerRef.current
        ? videoContainerRef.current
        : document.documentElement;
      if (targetEl && !document.fullscreenElement) {
        if (targetEl.requestFullscreen) {
          await targetEl.requestFullscreen().catch(() => {});
        } else if ((targetEl as any).webkitRequestFullscreen) {
          await (targetEl as any).webkitRequestFullscreen().catch(() => {});
        } else if ((targetEl as any).mozRequestFullScreen) {
          await (targetEl as any).mozRequestFullScreen().catch(() => {});
        } else if ((targetEl as any).msRequestFullscreen) {
          await (targetEl as any).msRequestFullscreen().catch(() => {});
        } else if (!videoFinishedRef.current && (videoRef.current as any)?.webkitEnterFullscreen) {
          (videoRef.current as any).webkitEnterFullscreen();
        }
      }
    } catch (err) {
      console.info("Using CSS fixed viewport fullscreen fallback:", err);
    }
  };

  const exitFullscreenAuto = async () => {
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else if ((document as any).webkitFullscreenElement && (document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen().catch(() => {});
      }
    } catch (err) {
      console.info("Exit full screen note:", err);
    }
  };

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      await enterFullscreenAuto();
    } else {
      await exitFullscreenAuto();
    }
  };

  // Full HD 1080p Canvas Engine:
  // YouTube defaults to 240p when the iframe DOM canvas is rendered at smaller sizes (< 640px).
  // By maintaining an internal 1920x1080 viewport scaled down with CSS transform,
  // YouTube detects a native Full HD 1080p canvas and directly serves the 1080p stream from frame 0.
  const [ytStageScale, setYtStageScale] = useState<number>(1);

  useEffect(() => {
    const updateScale = () => {
      const el = videoContainerRef.current;
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) {
        const scaleX = w / 1920;
        const scaleY = h / 1080;
        const s = videoFit === "cover" ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
        setYtStageScale(s > 0 ? s : 1);
      }
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", updateScale);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && videoContainerRef.current) {
      ro = new ResizeObserver(updateScale);
      ro.observe(videoContainerRef.current);
    }
    return () => {
      window.removeEventListener("resize", updateScale);
      window.removeEventListener("orientationchange", updateScale);
      if (ro) ro.disconnect();
    };
  }, [videoFit, isFullscreen, hasStarted, videoFinished, activeVideoSlot]);

  // Track triggers that have already been played during this session, removing them from available view ("apagando os que já foram utilizados")
  const [usedTriggerIds, setUsedTriggerIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("eco_used_trigger_ids");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem("eco_used_trigger_ids", JSON.stringify(usedTriggerIds));
    } catch (_) {}
  }, [usedTriggerIds]);

  const restoreUsedTriggers = () => {
    setUsedTriggerIds([]);
    try {
      localStorage.removeItem("eco_used_trigger_ids");
    } catch (_) {}
    setAiResponseText("Ciclo de gatilhos restaurado. Todos os comandos estão disponíveis novamente.");
  };

  // Track playback start time to prevent premature video ended events
  const playStartRef = useRef<number>(Date.now());

  // Helper to enforce user configured resolution automatically on YouTube player (1080p, 720p, etc.)
  const enforceYtQuality = (qualityOverride?: VideoQualityPreference) => {
    const q = qualityOverride || preferredVideoQualityRef.current || preferredVideoQuality;
    const targetQ = q === "auto" ? "hd1080" : q;

    // Send postMessage commands directly to YouTube iframe
    if (ytIframeRef.current?.contentWindow) {
      try {
        const win = ytIframeRef.current.contentWindow;
        // YouTube API: listening handshake so player broadcasts playback state events
        win.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*');
        
        // Command 1: setPlaybackQuality
        win.postMessage(JSON.stringify({
          event: "command",
          func: "setPlaybackQuality",
          args: [targetQ]
        }), '*');

        // Command 2: setPlaybackQualityRange (forces minimum to 1080p)
        win.postMessage(JSON.stringify({
          event: "command",
          func: "setPlaybackQualityRange",
          args: [targetQ, "highres"]
        }), '*');

        // Command 3: setSuggestedQuality
        win.postMessage(JSON.stringify({
          event: "command",
          func: "setSuggestedQuality",
          args: [targetQ]
        }), '*');
      } catch (_) {}
    }
  };

  const enforceYtMaxQuality = enforceYtQuality;

  // Repeatedly pulse the quality command during video start, playback, and buffering so YouTube locks into 1080p resolution automatically
  const triggerQualityAutoPulse = (qualityOverride?: VideoQualityPreference) => {
    enforceYtQuality(qualityOverride);
    const intervals = [50, 150, 300, 600, 1000, 1800, 2800, 4000];
    intervals.forEach(delay => {
      setTimeout(() => {
        enforceYtQuality(qualityOverride);
      }, delay);
    });
  };

  const trigger1080pAutoPulse = triggerQualityAutoPulse;

  // Centralized Video Slot Trigger: Starts any video (question, intro or intro2) in FULL SCREEN, resets state, and auto-plays once
  const triggerVideoSlot = (slotId: string, announceText?: string) => {
    // Prevent accidental duplicate re-trigger of the same active video within 1.5s
    if (
      !videoFinishedRef.current &&
      activeVideoSlotRef.current === slotId &&
      Date.now() - playStartRef.current < 1500
    ) {
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
    }

    playStartRef.current = Date.now();
    ytInitialMuteRef.current = slotId === "intro" || slotId === "intro2" ? false : videoMuted;
    videoFinishedRef.current = false;
    activeVideoSlotRef.current = slotId;
    setIsListening(false);
    setVideoPlayError("");
    setShowReplayPrompt(false);
    setHasStarted(true);
    setVideoFinished(false);
    setActiveVideoSlot(slotId);
    setYtReloadKey(prev => prev + 1);

    if (slotId === "intro") {
      setExperienceStage("intro1");
    } else if (slotId === "intro2") {
      setExperienceStage("intro2");
    } else {
      setExperienceStage("ready");
    }

    if (announceText) {
      setAiResponseText(announceText);
    }

    // Mark question trigger as used so it displays visual status (remains playable)
    if (slotId !== "intro" && slotId !== "intro2") {
      setUsedTriggerIds(prev => prev.includes(slotId) ? prev : [...prev, slotId]);
    }

    // Automatically enter full screen whenever video starts or after a question
    enterFullscreenAuto();

    // Automatically enforce 1080p resolution on start
    trigger1080pAutoPulse();

    setTimeout(() => {
      const currentUrl =
        slotId === "intro"
          ? introUrl
          : slotId === "intro2"
          ? intro2Url
          : (questions.find(q => q.id === slotId)?.videoUrl || "");
      if (!isYouTubeUrl(currentUrl) && videoRef.current) {
        videoRef.current.currentTime = 0;
        const p = videoRef.current.play();
        if (p !== undefined) {
          p.catch(err => console.warn("Video auto-play catch:", err));
        }
      }
    }, 70);
  };

  const handleVideoTouch = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      toggleFullscreen();
    }
    lastTapRef.current = now;
  };

  const [hidePanels, setHidePanels] = useState<boolean>(false);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Background Image State (Amazon Rainforest Wildlife)
  const [showBgImage, setShowBgImage] = useState<boolean>(() => {
    const saved = localStorage.getItem("eco_show_bg_image");
    return saved !== null ? saved === "true" : true;
  });
  const [bgOpacity, setBgOpacity] = useState<number>(() => {
    const saved = localStorage.getItem("eco_bg_opacity");
    return saved !== null ? Number(saved) : 35;
  });

  useEffect(() => {
    localStorage.setItem("eco_show_bg_image", String(showBgImage));
  }, [showBgImage]);

  useEffect(() => {
    localStorage.setItem("eco_bg_opacity", String(bgOpacity));
  }, [bgOpacity]);

  // Trepadeiras & Drones de Monitoramento Eco-Design
  const [showVines, setShowVines] = useState<boolean>(() => {
    const saved = localStorage.getItem("eco_show_vines");
    return saved !== null ? saved === "true" : true;
  });
  const [showDrones, setShowDrones] = useState<boolean>(() => {
    const saved = localStorage.getItem("eco_show_drones");
    return saved !== null ? saved === "true" : true;
  });

  useEffect(() => {
    localStorage.setItem("eco_show_vines", String(showVines));
  }, [showVines]);

  useEffect(() => {
    localStorage.setItem("eco_show_drones", String(showDrones));
  }, [showDrones]);

  // Web Speech API references
  const recognitionRef = useRef<any>(null);

  // Match helper uses the centralized exported getFuzzyMatchScore function above

  // Sync state metadata to localStorage
  useEffect(() => {
    if (introUrl && !introUrl.startsWith("blob:")) {
      localStorage.setItem("eco_intro_url", introUrl);
    }
    localStorage.setItem("eco_intro_name", introName);

    if (intro2Url && !intro2Url.startsWith("blob:")) {
      localStorage.setItem("eco_intro2_url", intro2Url);
    }
    localStorage.setItem("eco_intro2_name", intro2Name);
    
    const configToSave = questions.map(q => ({
      id: q.id,
      phrase: q.phrase,
      videoUrl: q.videoUrl && !q.videoUrl.startsWith("blob:") ? q.videoUrl : "",
      videoName: q.videoName
    }));
    localStorage.setItem("eco_custom_questions", JSON.stringify(configToSave));
  }, [questions, introUrl, introName, intro2Url, intro2Name]);

  const activeVideoSlotRef = useRef(activeVideoSlot);
  const videoFinishedRef = useRef(videoFinished);
  useEffect(() => {
    activeVideoSlotRef.current = activeVideoSlot;
  }, [activeVideoSlot]);
  useEffect(() => {
    videoFinishedRef.current = videoFinished;
  }, [videoFinished]);

  // Handle ended event for both YouTube and direct HTML5 videos
  const handleVideoEnded = () => {
    if (videoFinishedRef.current) return;
    const currentSlot = activeVideoSlotRef.current;
    videoFinishedRef.current = true;

    // Explicitly halt active player so audio/video ends cleanly and never auto-restarts
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch (_) {}
    }
    if (ytIframeRef.current?.contentWindow) {
      try {
        ytIframeRef.current.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', '*');
      } catch (_) {}
    }

    // Exit native/CSS fullscreen cleanly so the transition screen (INICIAR EXPERIÊNCIA) or Taya hub displays immediately
    void exitFullscreenAuto();

    setVideoFinished(true);
    setShowReplayPrompt(true);
    setIsAnalyzing(false);
    setIsTranscribing(false);
    setSpeechError("");
    setRealtimeSpeech("");
    setViewedSlots((prev) => {
      if (prev.includes(currentSlot)) return prev;
      return [...prev, currentSlot];
    });

    if (currentSlot === "intro") {
      setExperienceStage("intro1_ended");
    } else if (currentSlot === "intro2") {
      setExperienceStage("ready");
      setAiResponseText("Introdução concluída! Taya está ouvindo — faça sua pergunta ou selecione um cartão.");
    } else {
      setExperienceStage("ready");
      setAiResponseText("Vídeo concluído! Taya retornou ao modo de escuta para sua próxima pergunta.");
    }
  };

  const handleFalarComTaya = () => {
    ytInitialMuteRef.current = false;
    setVideoMuted(false);
    setExperienceStage("intro1");
    triggerVideoSlot("intro");
  };

  const handleStartExperience = () => {
    ytInitialMuteRef.current = false;
    setVideoMuted(false);
    setExperienceStage("intro2");
    triggerVideoSlot("intro2", "Iniciando preparação para a experiência...");
  };

  const handleVideoEndedRef = useRef(handleVideoEnded);
  useEffect(() => {
    handleVideoEndedRef.current = handleVideoEnded;
  });

  const handleReplayVideo = () => {
    playStartRef.current = Date.now();
    ytInitialMuteRef.current = videoMuted;
    videoFinishedRef.current = false;
    setVideoFinished(false);
    if (activeVideoSlot === "intro") {
      setExperienceStage("intro1");
    } else if (activeVideoSlot === "intro2") {
      setExperienceStage("intro2");
    }
    enterFullscreenAuto();
    const currentUrl = getActiveVideoUrl();
    const ytId = getYouTubeVideoId(currentUrl);
    if (ytId) {
      setYtReloadKey(prev => prev + 1);
      trigger1080pAutoPulse();
    } else if (videoRef.current) {
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => console.warn("Failed to play: ", err));
      }
    }
  };

  // Listen to YouTube postMessage events for auto-ended state detection and 1080p quality enforcement
  useEffect(() => {
    const handleYtMessage = (event: MessageEvent) => {
      try {
        let payload: any = event.data;
        if (typeof payload === "string") {
          try {
            payload = JSON.parse(payload);
          } catch (_) {
            return;
          }
        }
        if (payload) {
          // When YouTube player reports ready, listening, or transitions to playing (1) or buffering (3)
          if (
            payload.event === "onReady" ||
            payload.event === "initialDelivery" ||
            payload.event === "listening" ||
            payload.info === 1 ||
            payload.info === 3 ||
            (payload.info && (payload.info.playerState === 1 || payload.info.playerState === 3))
          ) {
            enforceYtMaxQuality();
          }

          // YouTube API onStateChange: 0 is ENDED (Video finished)
          // Guard: Only allow ended state after at least 1.5 seconds of playback and never if already finished
          const elapsed = Date.now() - playStartRef.current;
          if (!videoFinishedRef.current && elapsed > 1500) {
            const isEnded = 
              (payload.event === "onStateChange" && (payload.info === 0 || payload.data === 0)) ||
              (payload.info && payload.info.playerState === 0) ||
              (payload.data && payload.data.playerState === 0) ||
              (payload.info && typeof payload.info.currentTime === "number" && typeof payload.info.duration === "number" && payload.info.duration > 1 && payload.info.currentTime >= payload.info.duration - 0.5);

            if (isEnded) {
              handleVideoEndedRef.current();
            }
          }
        }
      } catch (_) {}
    };

    window.addEventListener("message", handleYtMessage);
    return () => window.removeEventListener("message", handleYtMessage);
  }, [activeVideoSlot]);

  // Sync mute to both HTML5 video and YouTube iframe via postMessage
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = videoMuted;
    }
    if (ytIframeRef.current?.contentWindow) {
      try {
        const cmd = videoMuted ? "mute" : "unMute";
        ytIframeRef.current.contentWindow.postMessage(`{"event":"command","func":"${cmd}","args":""}`, '*');
        enforceYtMaxQuality();
      } catch (_) {}
    }
  }, [videoMuted, ytReloadKey]);

  // Keyboard shortcut: Escape key allows concluding/skipping video early (ideal for testing & presentations)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && hasStarted && !videoFinished) {
        handleVideoEndedRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasStarted, videoFinished]);

  // Dynamic audio and speech recognition lifecycle is managed on-demand via toggleListening

  // Active video URL resolver
  const activeVideoUrl = (() => {
    if (activeVideoSlot === "intro") {
      return introUrl;
    }
    if (activeVideoSlot === "intro2") {
      return intro2Url;
    }
    const match = questions.find(q => q.id === activeVideoSlot);
    if (match) {
      return match.videoUrl;
    }
    return "";
  })();

  // Handle URL input for any trigger slot (YouTube, direct MP4, etc.)
  const handleUrlChange = (slotId: string, url: string) => {
    const trimmed = url.trim();
    const isYt = isYouTubeUrl(trimmed);
    const ytId = getYouTubeVideoId(trimmed);
    const autoName = isYt ? `YouTube [${ytId}]` : (trimmed ? "Vídeo Web" : "");

    if (slotId === "intro") {
      setIntroUrl(trimmed);
      if (trimmed) {
        setIntroName(autoName || "Apresentação Inicial (Intro 1)");
      }
      if (activeTab !== "settings") setActiveVideoSlot("intro");
    } else if (slotId === "intro2") {
      setIntro2Url(trimmed);
      if (trimmed) {
        setIntro2Name(autoName || "Preparação da Experiência (Intro 2)");
      }
      if (activeTab !== "settings") setActiveVideoSlot("intro2");
    } else {
      setQuestions(prev => prev.map(q => {
        if (q.id === slotId) {
          return {
            ...q,
            videoUrl: trimmed,
            videoName: trimmed ? (autoName || q.videoName || "Vídeo Configurado") : ""
          };
        }
        return q;
      }));
      if (activeTab !== "settings") setActiveVideoSlot(slotId);
    }
  };

  // Handle local video files selection
  const handleFileChange = (slotId: string, file: File) => {
    const url = URL.createObjectURL(file);
    if (slotId === "intro") {
      setIntroUrl(url);
      setIntroName(file.name);
      if (activeTab !== "settings") setActiveVideoSlot("intro");
    } else if (slotId === "intro2") {
      setIntro2Url(url);
      setIntro2Name(file.name);
      if (activeTab !== "settings") setActiveVideoSlot("intro2");
    } else {
      setQuestions(prev => prev.map(q => {
        if (q.id === slotId) {
          return { ...q, videoUrl: url, videoName: file.name };
        }
        return q;
      }));
      if (activeTab !== "settings") setActiveVideoSlot(slotId);
    }
  };

  // Add questions helper with default YouTube video
  const addQuestion = () => {
    const newId = `trigger_${Date.now()}`;
    setQuestions(prev => [
      ...prev,
      {
        id: newId,
        phrase: `nova resposta ${prev.length + 1}`,
        videoUrl: "https://www.youtube.com/watch?v=1La4QzGeaaQ",
        videoName: "Vídeo YouTube"
      }
    ]);
  };

  // Remove question helper
  const removeQuestion = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Excluir Gatilho",
      message: "Deseja mesmo excluir este gatilho de ativação por voz? Essa ação não pode ser desfeita.",
      onConfirm: () => {
        setQuestions(prev => prev.filter(q => q.id !== id));
        if (activeVideoSlot === id) {
          setActiveVideoSlot("intro");
        }
      }
    });
  };

  const updateQuestionPhrase = (id: string, phrase: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === id) {
        return { ...q, phrase };
      }
      return q;
    }));
  };

  const getActiveVideoUrl = () => {
    return activeVideoUrl;
  };

  const getActiveVideoTitle = () => {
    if (activeVideoSlot === "intro") return `INTRO 1 — APRESENTAÇÃO INICIAL: ${introName || "Vídeo"}`;
    if (activeVideoSlot === "intro2") return `INTRO 2 — PREPARAÇÃO: ${intro2Name || "Vídeo"}`;
    const match = questions.find(q => q.id === activeVideoSlot);
    if (match) {
      return `PROJEÇÃO: ${match.phrase.toUpperCase()} (${match.videoName || "Vídeo"})`;
    }
    return "APRESENTAÇÃO INICIAL";
  };

  const isIntroSpecialVideo = activeVideoSlot === "intro" && (
    introName === "WhatsApp Video 2026-06-12 at 08.35.25.mp4" ||
    introName === "WhatsApp Video 2026-06-12 at 08.35.25" ||
    introName?.includes("WhatsApp Video 2026-06-12 at 08.35.25.mp4") ||
    getActiveVideoTitle() === "APRESENTAÇÃO INICIAL: WhatsApp Video 2026-06-12 at 08.35.25.mp4"
  );

  const playableSlots = [
    ...(introUrl ? ["intro"] : []),
    ...(intro2Url ? ["intro2"] : []),
    ...questions.filter(q => q.videoUrl).map(q => q.id)
  ];

  const allVideosPlayed = playableSlots.length > 0 && playableSlots.every(slot => viewedSlots.includes(slot));

  const resetAllTriggers = () => {
    setConfirmModal({
      isOpen: true,
      title: "Redefinir Tudo",
      message: "Deseja restaurar todos os vídeos e gatilhos para os links padrão gravados diretamente no código?",
      onConfirm: () => {
        setIntroUrl(DEFAULT_INTRO_URL);
        setIntroName(DEFAULT_INTRO_NAME);
        setIntro2Url(DEFAULT_INTRO2_URL);
        setIntro2Name(DEFAULT_INTRO2_NAME);
        setQuestions(DEFAULT_QUESTIONS);
        setActiveVideoSlot("intro");
        setExperienceStage("intro1");
        setLastSpeechDetected("");
        setRealtimeSpeech("");
        setUsedTriggerIds([]);
        setViewedSlots([]);
        try {
          localStorage.setItem("eco_questions_version", VIDEO_CONFIG_VERSION);
          localStorage.setItem("eco_custom_questions", JSON.stringify(DEFAULT_QUESTIONS));
          localStorage.setItem("eco_intro_url", DEFAULT_INTRO_URL);
          localStorage.setItem("eco_intro_name", DEFAULT_INTRO_NAME);
          localStorage.setItem("eco_intro2_url", DEFAULT_INTRO2_URL);
          localStorage.setItem("eco_intro2_name", DEFAULT_INTRO2_NAME);
          localStorage.removeItem("eco_used_trigger_ids");
        } catch (_) {}
        setAiResponseText("Ajustes redefinidos para os gatilhos e links padrão gravados no código.");
      }
    });
  };

  const resetToCodeDefaults = () => {
    setIntroUrl(DEFAULT_INTRO_URL);
    setIntroName(DEFAULT_INTRO_NAME);
    setIntro2Url(DEFAULT_INTRO2_URL);
    setIntro2Name(DEFAULT_INTRO2_NAME);
    setQuestions(DEFAULT_QUESTIONS);
    setActiveVideoSlot("intro");
    setExperienceStage("intro1");
    setUsedTriggerIds([]);
    setViewedSlots([]);
    try {
      localStorage.setItem("eco_questions_version", VIDEO_CONFIG_VERSION);
      localStorage.setItem("eco_custom_questions", JSON.stringify(DEFAULT_QUESTIONS));
      localStorage.setItem("eco_intro_url", DEFAULT_INTRO_URL);
      localStorage.setItem("eco_intro_name", DEFAULT_INTRO_NAME);
      localStorage.setItem("eco_intro2_url", DEFAULT_INTRO2_URL);
      localStorage.setItem("eco_intro2_name", DEFAULT_INTRO2_NAME);
      localStorage.removeItem("eco_used_trigger_ids");
    } catch (_) {}
    setAiResponseText("Gatilhos gravados no código restaurados com sucesso em alta definição 1080p.");
  };

  // Main voice commander parser & matcher to trigger projection shifts
  const handleIncomingCommand = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const lowerText = trimmed.toLowerCase();

    // Hands-free voice commands requested by the user
    if (
      lowerText.includes("rever") || 
      lowerText.includes("reassistir") || 
      lowerText.includes("reproduzir novamente") || 
      lowerText.includes("ver de novo") ||
      lowerText.includes("rever video") ||
      lowerText.includes("rever vídeo")
    ) {
      handleReplayVideo();
      setAiResponseText("Vídeo reiniciado via comando de voz.");
      setIsAnalyzing(false);
      return;
    }

    if (
      lowerText.includes("iniciar do zero") || 
      lowerText.includes("iniciar do xzero") || 
      lowerText.includes("reiniciar") || 
      lowerText.includes("do zero") || 
      lowerText.includes("do xzero") || 
      lowerText.includes("iniciar do o0") || 
      lowerText.includes("do o0") ||
      lowerText.includes("começar do zero")
    ) {
      setViewedSlots([]);
      setUsedTriggerIds([]);
      try { localStorage.removeItem("eco_used_trigger_ids"); } catch (_) {}
      triggerVideoSlot("intro", "Visita reiniciada do zero. Todos os gatilhos foram reativados.");
      setIsAnalyzing(false);
      return;
    }

    if (
      lowerText.includes("restaurar gatilhos") || 
      lowerText.includes("reiniciar gatilhos") || 
      lowerText.includes("reativar gatilhos") || 
      lowerText.includes("zerar gatilhos") ||
      lowerText.includes("limpar gatilhos")
    ) {
      restoreUsedTriggers();
      setIsAnalyzing(false);
      return;
    }

    setLastSpeechDetected(trimmed);
    setInputText("");
    setIsAnalyzing(true);
    setSpeechError("");

    // Voice recognition ONLY evaluates registered question triggers (Intro 1 & Intro 2 are excluded)
    const virtualTriggers: Trigger[] = questions.map(q => ({
      id: q.id,
      phrase: q.phrase,
      videoUrl: q.videoUrl,
      description: `Pergunta: ${q.phrase}`
    }));

    try {
      const bestMatch = matchQuestionByVoice(trimmed, questions);

      if (bestMatch && bestMatch.score >= 0.5) {
        triggerVideoSlot(bestMatch.id, `[Sintonia] Pergunta correspondida! Transmitindo vídeo em tela cheia: "${bestMatch.phrase}"`);
        setIsAnalyzing(false);
        return;
      }

      // Query server for smart fallback matching among the 4 registered triggers
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: trimmed,
          triggers: virtualTriggers
        })
      });

      if (!response.ok) {
        throw new Error("Erro de resposta do servidor de análise.");
      }

      const result = await response.json();
      const matchedId = result.matchedTriggerId;

      if (matchedId) {
        const matchedQuestion = questions.find(q => q.id === matchedId);
        if (matchedQuestion) {
          triggerVideoSlot(matchedId, result.response || `Entendi! Sintonizando o vídeo em tela cheia: "${matchedQuestion.phrase}"`);
        } else {
          setAiResponseText("Comando não identificado. Por favor, fale uma das perguntas configuradas.");
        }
      } else {
        const phrasesList = questions.map(q => `"${q.phrase}"`).join(" ou ");
        setAiResponseText(`Comando não identificado. Por favor, fale uma pergunta configurada: ${phrasesList}.`);
      }

    } catch (err) {
      // Local strict offline fallback matcher
      const bestMatch = matchQuestionByVoice(trimmed, questions);

      if (bestMatch && bestMatch.score > 0.35) {
        triggerVideoSlot(bestMatch.id, `[Sintonizado] Transmitindo em tela cheia: "${bestMatch.phrase}"`);
      } else {
        const phrasesList = questions.map(q => `"${q.phrase}"`).join(" ou ");
        setAiResponseText(`Não foi possível compreender "${trimmed}". Diga uma das perguntas: ${phrasesList}.`);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleIncomingCommandRef = useRef(handleIncomingCommand);
  useEffect(() => {
    handleIncomingCommandRef.current = handleIncomingCommand;
  });

  // Request microphone permission explicitly (triggers browser dialog on mobile iOS/Android)
  const requestMicrophonePermission = async (): Promise<boolean> => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setSpeechError("Navegador não possui suporte para acesso ao microfone.");
        setMicPermission("unsupported");
        return false;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });

      setMicPermission("granted");
      setSpeechError("");
      // Release tracks immediately
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (err: any) {
      console.warn("Microphone permission error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicPermission("denied");
        setSpeechError("Microfone bloqueado pelo navegador. Toque em 'Habilitar Microfone' para liberar.");
        setShowMicModal(true);
      } else {
        setSpeechError(`Erro no microfone: ${err.message || err.name}`);
      }
      return false;
    }
  };

  const cleanupAudioRecording = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    if (autoStopTimeoutRef.current) {
      clearTimeout(autoStopTimeoutRef.current);
      autoStopTimeoutRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (_) {}
      audioContextRef.current = null;
    }
    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach(t => t.stop());
      } catch (_) {}
      audioStreamRef.current = null;
    }
    setAudioLevel(0);
    setIsRecordingMedia(false);
  };

  const stopMediaRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.warn("Error stopping MediaRecorder:", err);
        cleanupAudioRecording();
        setIsListening(false);
      }
    } else {
      cleanupAudioRecording();
      setIsListening(false);
    }
  };

  const startMediaRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setSpeechError("Captura de microfone indisponível neste navegador.");
        return;
      }

      setSpeechError("");
      setRealtimeSpeech("");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });

      audioStreamRef.current = stream;
      setMicPermission("granted");
      setIsListening(true);
      setIsRecordingMedia(true);
      setRecordingDuration(0);

      // Real-time audio analyzer for visual sound feedback on mobile
      try {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtxClass) {
          const ctx = new AudioCtxClass();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.5;
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          audioContextRef.current = ctx;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const tickLevel = () => {
            if (!audioStreamRef.current) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            const level = Math.min(100, Math.round((avg / 120) * 100));
            setAudioLevel(level);
            animationFrameRef.current = requestAnimationFrame(tickLevel);
          };
          tickLevel();
        }
      } catch (e) {
        console.warn("Audio meter setup skipped:", e);
      }

      // Check supported MIME type across mobile devices
      const candidateMimes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/aac",
        "audio/ogg;codecs=opus"
      ];
      let selectedMime = "";
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported) {
        for (const m of candidateMimes) {
          if (MediaRecorder.isTypeSupported(m)) {
            selectedMime = m;
            break;
          }
        }
      }

      const recorder = selectedMime
        ? new MediaRecorder(stream, { mimeType: selectedMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const recordedMime = recorder.mimeType || selectedMime || "audio/webm";
        const chunks = [...audioChunksRef.current];
        cleanupAudioRecording();
        setIsListening(false);

        if (chunks.length === 0) {
          setSpeechError("Nenhum áudio detectado.");
          return;
        }

        const audioBlob = new Blob(chunks, { type: recordedMime });
        if (audioBlob.size < 400) {
          setSpeechError("Áudio muito curto. Fale um comando como 'Me fale da tecnologia' ou 'Fale dos animais'.");
          return;
        }

        setIsAnalyzing(true);
        setIsTranscribing(true);
        setSpeechError("");

        try {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            try {
              const base64Data = reader.result as string;
              const res = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  audioData: base64Data,
                  mimeType: recordedMime
                })
              });

              if (!res.ok) {
                throw new Error(`Servidor retornou status ${res.status}`);
              }

              const data = await res.json();
              setIsTranscribing(false);
              setIsAnalyzing(false);

              if (data.transcript && data.transcript.trim()) {
                const text = data.transcript.trim();
                setLastSpeechDetected(text);
                setRealtimeSpeech("");
                handleIncomingCommandRef.current(text);
              } else {
                setSpeechError("Nenhuma fala detectada no áudio gravado. Tente falar mais próximo ao celular.");
              }
            } catch (err: any) {
              console.error("Transcribe API error:", err);
              setIsTranscribing(false);
              setIsAnalyzing(false);
              setSpeechError("Não foi possível transcrever o áudio gravado.");
            }
          };
        } catch (err: any) {
          setIsTranscribing(false);
          setIsAnalyzing(false);
          setSpeechError("Erro ao processar áudio.");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);

      // Increment recording duration every second
      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      // Auto stop after 7 seconds if user doesn't tap again
      autoStopTimeoutRef.current = setTimeout(() => {
        if (recorder.state === "recording") {
          recorder.stop();
        }
      }, 7000);

    } catch (err: any) {
      console.warn("MediaRecorder start error:", err);
      cleanupAudioRecording();
      setIsListening(false);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicPermission("denied");
        setSpeechError("Acesso ao microfone negado no celular.");
        setShowMicModal(true);
      } else {
        setSpeechError(`Erro ao abrir microfone: ${err.message || err.name}`);
      }
    }
  };

  // Native Web Speech API driver with clean per-session instantiation
  const startListeningNative = (SpeechRecognitionClass: any) => {
    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (_) {}
      }

      const rec = new SpeechRecognitionClass();
      rec.continuous = false;
      rec.lang = "pt-BR";
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setIsRecordingMedia(false);
        setSpeechError("");
        setRealtimeSpeech("");
      };

      rec.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (interimTranscript) {
          setRealtimeSpeech(interimTranscript);
        }

        if (finalTranscript) {
          setLastSpeechDetected(finalTranscript);
          setRealtimeSpeech("");
          setIsListening(false);
          handleIncomingCommandRef.current(finalTranscript);
        }
      };

      rec.onerror = (event: any) => {
        setIsListening(false);
        setRealtimeSpeech("");
        console.warn("Native SpeechRecognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicPermission("denied");
          setSpeechError("Reconhecimento nativo bloqueado. Comutando para gravação de áudio...");
          // Fallback to MediaRecorder on mobile
          startMediaRecording();
        } else if (event.error === "no-speech") {
          setSpeechError("Nenhuma fala detectada. Toque e fale claramente.");
        } else if (event.error === "network") {
          setSpeechError("Rede indisponível no reconhecimento nativo. Comutando para gravação de áudio...");
          startMediaRecording();
        } else {
          setSpeechError(`Aviso do microfone: ${event.error}`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      console.warn("Native SpeechRecognition start failed, falling back to MediaRecorder:", err);
      startMediaRecording();
    }
  };

  // Unified voice listening toggle
  const toggleListening = async () => {
    if (!hasStarted) {
      setHasStarted(true);
    }

    if (isListening || isRecordingMedia) {
      if (isRecordingMedia) {
        stopMediaRecording();
      } else if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
      }
      setIsListening(false);
      return;
    }

    setSpeechError("");
    setRealtimeSpeech("");

    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    // On mobile devices (iOS/Android), MediaRecorder + Gemini is the 100% reliable path:
    // It triggers the native browser microphone permission dialog instantly on tap without Web Speech drops or silent crashes.
    if (isMobile || preferredSpeechEngine === "gemini" || !SpeechRecognitionClass) {
      await startMediaRecording();
      return;
    }

    // On desktop, verify microphone permission and start native streaming Web Speech
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(t => t.stop());
        setMicPermission("granted");
      }
      startListeningNative(SpeechRecognitionClass);
    } catch (err: any) {
      console.warn("Web Speech pre-check error, falling back to MediaRecorder:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMicPermission("denied");
        setSpeechError("Permissão de microfone negada. Toque no cadeado do navegador para permitir o microfone.");
        setShowMicModal(true);
      } else {
        await startMediaRecording();
      }
    }
  };

  // Unified visual state for Taya protagonist indicators (ouvindo, pensando, reproduzindo, pronta)
  const tayaVisualState: TayaVisualState =
    isListening || isRecordingMedia
      ? "listening"
      : isAnalyzing || isTranscribing
      ? "thinking"
      : hasStarted && !videoFinished
      ? "speaking"
      : "idle";

  return (
    <div id="ecobot-root" className="min-h-screen bg-[#022B1D] text-white font-sans flex flex-col selection:bg-[#A3FF12] selection:text-[#022B1D] relative overflow-x-hidden pixel-dither-bg">
      {/* Subtle Pixel Circuit Grid */}
      <div className="fixed inset-0 pointer-events-none z-0 cyber-grid opacity-75" aria-hidden="true" />
      
      {/* Immersive Pixel Art Rainforest Backdrop */}
      {showBgImage && (
        <div 
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-opacity duration-500" 
          aria-hidden="true"
          style={{ opacity: !hasStarted && activeTab === "chat" ? 0.45 : bgOpacity / 100 }}
        >
          <img
            src={!hasStarted && activeTab === "chat" ? TAYA_SCENE_SRC : "/assets/images/amazon_wildlife.jpg"}
            alt="Cenário Floresta Pixel Art Raízes Digitais"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-[1.02] pixel-art"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#022B1D]/80 via-[#022B1D]/70 to-[#022B1D]/95 pointer-events-none" />
        </div>
      )}

      {/* Pixel Art Rainforest Vines & Environmental Sensors */}
      <BioVines visible={showVines && !isFullscreen && !showPixelRun} opacity={34} />

      {/* Pixel Art Patrol & Probe Drones (RD-01, RD-02, RD-03) */}
      <EcoDrones
        visible={showDrones && !isFullscreen && !showPixelRun}
        onDroneInspect={(name, telemetry) => {
          setAiResponseText(`[${name}] ${telemetry}`);
        }}
      />

      {/* Waveform keyframe for active pixel recording */}
      <style>{`
        @keyframes customGrow {
          0%, 100% { height: 4px; }
          50% { height: 18px; }
        }
        .v-wave-1 { animation: customGrow 0.45s steps(3, end) infinite; }
        .v-wave-2 { animation: customGrow 0.6s steps(3, end) infinite 0.12s; }
        .v-wave-3 { animation: customGrow 0.4s steps(3, end) infinite 0.24s; }
        .v-wave-4 { animation: customGrow 0.55s steps(3, end) infinite 0.36s; }
      `}</style>

      {/* Top Pixel Navigation Header — shown in Settings or Ready state */}
      {!hidePanels && !isFullscreen && !showPixelRun && (activeTab === "settings" || (hasStarted && experienceStage === "ready" && videoFinished)) && (
        <header id="ecobot-nav" className="bg-[#022B1D]/95 border-b-[3px] border-[#39E75F] shadow-[0_4px_0_#011a11] py-2.5 px-3 sm:px-6 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto flex flex-wrap md:flex-nowrap items-center justify-between gap-3">
            
            {/* Left side: Official transparent pixel logo & title */}
            <div className="flex items-center gap-3 select-none shrink-0">
              <img
                src={RAIZES_LOGO_SRC}
                alt="Logo Raízes Digitais"
                referrerPolicy="no-referrer"
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 bg-transparent border-0 shadow-none pixel-art"
              />
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg sm:text-xl tracking-wide text-white uppercase leading-none whitespace-nowrap">
                  <span className="text-[#A3FF12]">Raízes</span> Digitais
                </span>
                <div className="flex items-center gap-2 mt-1 text-xs font-display text-[#00D9FF]">
                  <span className="whitespace-nowrap">Assistente Taya</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#39E75F] whitespace-nowrap">{activeBiome.name}</span>
                  {isTablet && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-100 whitespace-nowrap">
                        <Tablet className="w-3 h-3" /> Tablet
                      </span>
                    </>
                  )}
                  {isMobile && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-100 whitespace-nowrap">
                        <Smartphone className="w-3 h-3" /> Celular
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Pixel Action buttons */}
            <div className="flex items-center gap-2 shrink-0 flex-nowrap overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={() => setShowVines(prev => !prev)}
                className={`pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold uppercase cursor-pointer whitespace-nowrap leading-none shrink-0 border-2 ${
                  showVines 
                    ? "border-[#39E75F] bg-[#064E32] text-[#A3FF12]" 
                    : "border-[#168447] bg-[#022B1D] text-emerald-200/75 hover:text-white"
                }`}
                title={showVines ? "Ocultar Vegetação Pixel" : "Ativar Vegetação Pixel"}
              >
                <PixelLeafIcon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">{showVines ? "Vegetação" : "Sem Plantas"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDrones(prev => !prev)}
                className={`pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold uppercase cursor-pointer whitespace-nowrap leading-none shrink-0 border-2 ${
                  showDrones 
                    ? "border-[#00D9FF] bg-[#064E32] text-[#00D9FF]" 
                    : "border-[#168447] bg-[#022B1D] text-emerald-200/75 hover:text-white"
                }`}
                title={showDrones ? "Ocultar Drones Pixel" : "Ativar Drones Pixel"}
              >
                <PixelDroneIcon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline whitespace-nowrap">{showDrones ? "Drones" : "Sem Drones"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowBgImage(prev => !prev)}
                className={`pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold uppercase cursor-pointer whitespace-nowrap leading-none shrink-0 border-2 ${
                  showBgImage 
                    ? "border-[#39E75F] bg-[#064E32] text-[#39E75F]" 
                    : "border-[#168447] bg-[#022B1D] text-emerald-200/75 hover:text-white"
                }`}
                title={showBgImage ? "Ocultar cenário de fundo" : "Ativar cenário de fundo"}
              >
                <PixelAntennaIcon className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline whitespace-nowrap">{showBgImage ? `Cenário ${bgOpacity}%` : "Cenário OFF"}</span>
              </button>

              {activeTab === "chat" && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold uppercase cursor-pointer whitespace-nowrap leading-none shrink-0 border-2 ${
                    isListening || isRecordingMedia
                      ? "bg-[#00D9FF] text-[#022B1D] border-white animate-pixel-blink"
                      : "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                  }`}
                  title={isListening || isRecordingMedia ? "Desativar microfone" : "Ativar microfone por voz"}
                >
                  {isListening || isRecordingMedia ? (
                    <>
                      <PixelMicOffIcon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{isRecordingMedia ? `Ouvindo (${recordingDuration}s)` : "Ouvindo..."}</span>
                    </>
                  ) : (
                    <>
                      <PixelMicIcon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">Falar</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab(activeTab === "chat" ? "settings" : "chat")}
                className={`pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-display font-bold uppercase cursor-pointer whitespace-nowrap leading-none shrink-0 border-2 ${
                  activeTab === "settings"
                    ? "text-[#022B1D] border-white bg-[#00D9FF]"
                    : "border-[#00D9FF] bg-[#064E32] text-white hover:text-[#A3FF12]"
                }`}
                title={activeTab === "chat" ? "Ir para Configurações" : "Ir para o Jogo / Assistente"}
              >
                {activeTab === "chat" ? (
                  <>
                    <PixelGearIcon className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">Ajustes</span>
                  </>
                ) : (
                  <>
                    <PixelComputerIcon className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">Assistente</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </header>
      )}

      {/* Main Area */}
      <main className={`flex-1 w-full max-w-7xl mx-auto ${isFullscreen || (hasStarted && !videoFinished) ? "p-0 sm:p-2 max-w-none" : "px-3 sm:px-6 py-4 sm:py-6"} flex flex-col justify-center items-center transition-all duration-300 relative z-10`}>
        
        {/* TELA INICIAL – BOAS-VINDAS PIXEL ART (Padrão 16-bit/8-bit fiel à imagem de referência) */}
        {activeTab === "chat" && !hasStarted && (
          <div className="w-full max-w-6xl mx-auto my-auto animate-fade-in">
            {/* Outer Stepped Pixel Frame */}
            <div className="relative bg-[#022B1D]/95 pixel-panel p-4 sm:p-6 md:p-8 overflow-hidden pixel-dither-bg">
              {/* Pixel Circuit Corner Trace Accents */}
              <span className="absolute top-0 left-0 w-4 h-4 bg-[#00D9FF] pointer-events-none" aria-hidden="true" />
              <span className="absolute top-0 right-0 w-4 h-4 bg-[#39E75F] pointer-events-none" aria-hidden="true" />
              <span className="absolute bottom-0 left-0 w-4 h-4 bg-[#39E75F] pointer-events-none" aria-hidden="true" />
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#00D9FF] pointer-events-none" aria-hidden="true" />
              <div className="hidden sm:flex items-center gap-1 absolute top-4 left-6 pointer-events-none" aria-hidden="true">
                <span className="w-8 h-1 bg-[#39E75F]" />
                <span className="w-2 h-2 bg-[#00D9FF]" />
              </div>

              {/* Top Pixel Banner + Gear */}
              <div className="relative z-10 flex items-center justify-between gap-3 mb-5 sm:mb-7">
                <div className="w-11 hidden sm:block" aria-hidden="true" />

                <div className="inline-flex items-center gap-2.5 bg-[#064E32] border-[3px] border-[#39E75F] px-4 sm:px-6 py-2 shadow-[0_0_0_2px_#022B1D,0_4px_0_#011a11] mx-auto sm:mx-0">
                  <PixelLeafIcon className="w-5 h-5 shrink-0" />
                  <span className="font-display font-bold text-xs sm:text-sm tracking-[0.14em] text-white uppercase whitespace-nowrap">
                    RAÍZES DIGITAIS <span className="text-[#00D9FF]">·</span> ASSISTENTE TAYA
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="pixel-btn w-11 h-11 flex items-center justify-center bg-[#064E32] hover:bg-[#00D9FF] text-[#A3FF12] hover:text-[#022B1D] border-2 border-[#39E75F] cursor-pointer shrink-0"
                  title="Configurações do sistema"
                  aria-label="Abrir configurações"
                >
                  <PixelGearIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Main Hero Grid: Taya Pixel Sprite Left + Logo/Dialogue/CTA Center + Pixel Run Card Right */}
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
                {/* Left Column: Character Taya in Pixel Art */}
                <div className="lg:col-span-4 flex flex-col items-center justify-center">
                  <TayaPortrait
                    state="idle"
                    size="hero"
                    statusLabel="TAYA · ASSISTENTE VIRTUAL"
                  />
                </div>

                {/* Center Column: Transparent Pixel Logo + Title + Dialogue Box + FALAR COM TAYA CTA */}
                <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left gap-4">
                  {/* Official Raízes Digitais Transparent PNG Logo flanked by Pixel Leaves */}
                  <div className="w-full flex items-center justify-center lg:justify-start gap-3 bg-transparent">
                    <PixelLeafIcon className="w-7 h-7 hidden sm:block scale-x-[-1]" />
                    <img
                      src={RAIZES_LOGO_SRC}
                      alt="Logo Raízes Digitais"
                      referrerPolicy="no-referrer"
                      className="w-28 h-28 sm:w-36 sm:h-36 object-contain bg-transparent border-0 shadow-none pixel-art"
                    />
                    <PixelLeafIcon className="w-7 h-7 hidden sm:block" />
                  </div>

                  {/* Pixel Circuit Wing Heading */}
                  <div className="flex items-center gap-2.5 justify-center lg:justify-start w-full">
                    <span className="hidden sm:inline-flex items-center gap-1" aria-hidden="true">
                      <span className="w-4 h-[3px] bg-[#A3FF12]" />
                      <span className="w-2 h-2 bg-[#00D9FF]" />
                    </span>
                    <h1 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide leading-tight [text-wrap:balance]">
                      <span className="text-[#A3FF12] text-glow-emerald">TAYA</span>{" "}
                      <span className="text-[#00D9FF]">·</span> RAÍZES DIGITAIS
                    </h1>
                    <span className="hidden sm:inline-flex items-center gap-1" aria-hidden="true">
                      <span className="w-2 h-2 bg-[#00D9FF]" />
                      <span className="w-4 h-[3px] bg-[#A3FF12]" />
                    </span>
                  </div>

                  {/* Stepped Pixel Speech Box */}
                  <div className="w-full relative bg-[#064E32]/75 border-[3px] border-[#39E75F] p-4 shadow-[0_0_0_2px_#022B1D,0_4px_0_#011a11]">
                    <span className="absolute top-0 right-0 w-3 h-3 bg-[#00D9FF]" aria-hidden="true" />
                    <span className="absolute bottom-0 left-0 w-3 h-3 bg-[#00D9FF]" aria-hidden="true" />
                    <p className="text-sm sm:text-[15px] text-white font-sans leading-relaxed">
                      "Olá! Eu sou a <strong className="text-[#A3FF12] font-bold">Taya</strong>, sua assistente virtual. Estou aqui para levar você a uma experiência de descobertas sobre a natureza, os biomas e a tecnologia.{" "}
                      <span className="text-[#A3FF12] font-bold">Vamos começar?</span>"
                    </p>
                  </div>

                  {/* Prominent Pixel Primary CTA: FALAR COM TAYA */}
                  <div className="w-full flex flex-col items-center lg:items-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleFalarComTaya}
                      className="pixel-btn-primary w-full sm:w-auto min-h-[54px] px-7 sm:px-9 py-3.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-lg uppercase tracking-wider border-[3px] border-[#A3FF12] cursor-pointer flex items-center justify-center gap-3 group whitespace-nowrap leading-none"
                    >
                      <PixelSpeechIcon className="w-6 h-6 shrink-0" />
                      <span>FALAR COM TAYA</span>
                      <PixelArrowRightIcon className="w-6 h-6 shrink-0 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Card PIXEL RUN ao lado da assistente virtual Taya */}
                <div className="lg:col-span-3 w-full">
                  {renderPixelRunCard()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 1: APRESENTAÇÃO DE VÍDEO & ASSISTENTE TAYA (Inicia exclusivamente após clicar em FALAR COM TAYA) */}
        {activeTab === "chat" && hasStarted && (
          <div className="max-w-5xl md:max-w-6xl mx-auto w-full flex flex-col items-center justify-center transition-all duration-300">
            <div className={`w-full relative ${isFullscreen ? "pt-0" : (hasStarted && !videoFinished) ? "pt-0" : "pt-1 sm:pt-2"}`}>
                
                {/* Main Video Box with Stepped Pixel Art Technological Bezel (hidden when video finished so stage screens never clip) */}
                <div 
                  ref={videoContainerRef}
                  onTouchEnd={handleVideoTouch}
                  className={
                    videoFinished
                      ? "hidden"
                      : isFullscreen || (hasStarted && !videoFinished)
                      ? `fixed inset-0 z-50 w-screen h-[100dvh] bg-[#022B1D] m-0 ${isFullscreen ? "p-0" : "p-2 sm:p-4 md:p-6"} overflow-hidden flex flex-col justify-center items-center cyber-grid`
                      : "bg-[#022B1D] pixel-panel relative w-full aspect-video max-h-[82dvh] sm:max-h-[660px] md:max-h-[720px] min-h-[240px] sm:min-h-[380px] md:min-h-[460px] flex flex-col justify-center items-center group transition-all duration-300"
                  }
                >
                  {/* Pixel Frame Wrapper */}
                  <div className={`relative w-full h-full ${isFullscreen ? "border-0" : "border-[3px] border-[#39E75F] shadow-[0_0_0_3px_#022B1D,0_0_28px_rgba(0,217,255,0.2)]"} bg-[#011a11] overflow-hidden flex flex-col justify-center items-center`}>
                    {/* Pixel Corner Trace Blocks */}
                    {!isFullscreen && !videoFinished && (
                      <>
                        <span className="absolute top-0 left-0 w-4 h-4 bg-[#00D9FF] z-30 pointer-events-none" aria-hidden="true" />
                        <span className="absolute bottom-0 left-0 w-4 h-4 bg-[#39E75F] z-30 pointer-events-none" aria-hidden="true" />
                        <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#00D9FF] z-30 pointer-events-none" aria-hidden="true" />
                      </>
                    )}

                    {/* Top-Left Live Taya Pixel Status Strip during Video Playback */}
                    {hasStarted && !videoFinished && (
                      <div className="absolute top-3 left-3 z-30 flex items-center gap-2 bg-[#022B1D]/95 px-3 py-1.5 border-2 border-[#00D9FF] shadow-[2px_2px_0_#011a11] max-w-[60vw]">
                        <PixelDroneIcon className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-display font-bold text-white truncate">
                          {experienceStage === "intro1"
                            ? "TAYA · APRESENTAÇÃO INICIAL"
                            : experienceStage === "intro2"
                            ? "TAYA · PREPARANDO EXPERIÊNCIA"
                            : "TAYA · REPRODUZINDO RESPOSTA"}
                        </span>
                      </div>
                    )}

                    {/* Controles discretos durante reprodução (sem exibir gatilhos nas Intros) */}
                    {hasStarted && !videoFinished && (
                      <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
                        {experienceStage === "ready" ? (
                          <button
                            type="button"
                            onClick={handleVideoEnded}
                            className="pixel-btn min-h-[38px] bg-[#39E75F] hover:bg-[#A3FF12] text-[#022B1D] border-2 border-[#A3FF12] px-3.5 py-1.5 font-display text-xs font-bold uppercase cursor-pointer flex items-center gap-1.5 whitespace-nowrap leading-none"
                            title="Concluir vídeo e exibir o painel da assistente Taya"
                          >
                            <PixelBinocularsIcon className="w-4 h-4 shrink-0" />
                            <span className="whitespace-nowrap leading-none">Ver Perguntas</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setVideoMuted(prev => !prev)}
                              className={`pixel-btn min-h-[38px] px-3 py-1.5 font-display text-xs font-bold uppercase cursor-pointer flex items-center gap-1.5 whitespace-nowrap leading-none border-2 ${
                                videoMuted
                                  ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12] animate-pixel-blink"
                                  : "bg-[#022B1D]/95 hover:bg-[#064E32] text-[#A3FF12] border-[#39E75F]"
                              }`}
                              title={videoMuted ? "Ativar áudio do vídeo" : "Silenciar áudio"}
                            >
                              {videoMuted ? <PixelVolumeOffIcon className="w-4 h-4 shrink-0" /> : <PixelVolumeOnIcon className="w-4 h-4 shrink-0" />}
                              <span className="whitespace-nowrap leading-none">{videoMuted ? "Ativar Som" : "Som Ativo"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab("settings");
                                exitFullscreenAuto();
                              }}
                              className="pixel-btn min-h-[38px] w-10 bg-[#022B1D]/95 hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#022B1D] border-2 border-[#00D9FF] cursor-pointer flex items-center justify-center"
                              title="Configurações dos vídeos e canais"
                            >
                              <PixelGearIcon className="w-4 h-4 shrink-0" />
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    {/* Floating Layout Toggles Overlay (Ocultado enquanto o vídeo toca) */}
                    {(hasStarted && videoFinished && experienceStage === "ready") && (
                      <div className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5 bg-[#022B1D]/95 p-1 border-2 border-[#39E75F] max-w-[calc(100%-1.25rem)] overflow-x-auto no-scrollbar">
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className={`pixel-btn bg-[#064E32] border border-[#39E75F] text-[#A3FF12] text-[10px] font-display font-bold uppercase px-2.5 py-1.5 cursor-pointer flex items-center gap-1 whitespace-nowrap leading-none shrink-0 ${
                            isFullscreen ? "bg-[#39E75F] text-[#022B1D]" : ""
                          }`}
                          title={isFullscreen ? "Sair da Tela Inteira" : "Tela Inteira"}
                        >
                          {isFullscreen ? <Minimize className="w-3.5 h-3.5 shrink-0" /> : <PixelFullscreenIcon className="w-3.5 h-3.5 shrink-0" />}
                          <span className="hidden sm:inline whitespace-nowrap leading-none">{isFullscreen ? "Sair" : "Tela Cheia"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setVideoFit(prev => prev === "contain" ? "cover" : "contain")}
                          className={`pixel-btn bg-[#064E32] border border-[#00D9FF] text-[#00D9FF] text-[10px] font-display font-bold uppercase px-2.5 py-1.5 cursor-pointer flex items-center gap-1 whitespace-nowrap leading-none shrink-0 ${
                            videoFit === "cover" ? "border-[#A3FF12] bg-[#168447] text-[#A3FF12]" : ""
                          }`}
                          title={videoFit === "contain" ? "Preencher Tela" : "Enquadramento Original Proporcional"}
                        >
                          <PixelComputerIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="hidden md:inline whitespace-nowrap leading-none">{videoFit === "cover" ? "Preenchido" : "Original"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const cycle: VideoQualityPreference[] = ["hd1080", "hd720", "large", "medium", "auto"];
                            const nextIdx = (cycle.indexOf(preferredVideoQuality) + 1) % cycle.length;
                            const nextQuality = cycle[nextIdx];
                            setPreferredVideoQuality(nextQuality);
                            triggerQualityAutoPulse(nextQuality);
                            setYtReloadKey(prev => prev + 1);
                          }}
                          className="pixel-btn bg-[#064E32] border border-[#39E75F] text-[#A3FF12] text-[10px] font-display font-bold uppercase px-2.5 py-1.5 cursor-pointer flex items-center gap-1 whitespace-nowrap leading-none shrink-0"
                          title="Alternar resolução"
                        >
                          <Sliders className="w-3 h-3 shrink-0" />
                          <span className="whitespace-nowrap leading-none font-bold">
                            {preferredVideoQuality === "hd1080" ? "1080p FHD" :
                             preferredVideoQuality === "hd720" ? "720p HD" :
                             preferredVideoQuality === "large" ? "480p" :
                             preferredVideoQuality === "medium" ? "360p" : "Auto"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setVideoMuted(prev => !prev)}
                          className="pixel-btn bg-[#064E32] border border-[#39E75F] text-[#39E75F] text-[10px] font-display font-bold uppercase px-2 py-1.5 cursor-pointer flex items-center gap-1 whitespace-nowrap leading-none shrink-0"
                          title={videoMuted ? "Ativar Áudio" : "Silenciar Áudio"}
                        >
                          {videoMuted ? <PixelVolumeOffIcon className="w-3.5 h-3.5 shrink-0 text-red-400" /> : <PixelVolumeOnIcon className="w-3.5 h-3.5 shrink-0 text-[#A3FF12]" />}
                        </button>

                        {!isFullscreen && (
                          <button
                            type="button"
                            onClick={() => setHidePanels(prev => !prev)}
                            className={`pixel-btn bg-[#064E32] border border-[#39E75F] text-[#39E75F] text-[10px] font-display font-bold uppercase px-2.5 py-1.5 cursor-pointer flex items-center gap-1 whitespace-nowrap leading-none shrink-0 ${hidePanels ? "bg-[#39E75F] text-[#022B1D]" : ""}`}
                            title={hidePanels ? "Mostrar Painel" : "Ocultar Informações"}
                          >
                            <PixelEyeIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden lg:inline whitespace-nowrap leading-none">{hidePanels ? "Ver Painel" : "Ocultar"}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Top Left Status Badge in Fullscreen */}
                    {isFullscreen && videoFinished && experienceStage === "ready" && (
                      <div className="absolute top-2.5 left-2.5 z-30 flex items-center gap-2 bg-[#022B1D]/95 px-3 py-1.5 border-2 border-[#00D9FF] text-xs font-display text-white whitespace-nowrap leading-none">
                        <span className="font-bold uppercase whitespace-nowrap leading-none">{activeVideoSlot === "intro" ? "Intro 1" : activeVideoSlot === "intro2" ? "Intro 2" : `Canal ${questions.findIndex(q => q.id === activeVideoSlot) + 1}`}</span>
                        <span className="text-[#00D9FF]" aria-hidden="true">·</span>
                        <span className="text-[#A3FF12] font-bold uppercase whitespace-nowrap leading-none">1080p FHD</span>
                      </div>
                    )}

                    {getActiveVideoUrl() ? (
                      <div className="absolute inset-0 bg-[#011a11] flex items-center justify-center">
                        {videoFinished ? (
                          <div className="w-full h-full bg-[#022B1D]" aria-hidden="true" />
                        ) : isYouTubeUrl(getActiveVideoUrl()) ? (
                          <div className="w-full h-full relative overflow-hidden bg-[#011a11] flex items-center justify-center">
                            {/* 1920x1080 Full HD Virtual Canvas */}
                            <div 
                              style={{
                                width: "1920px",
                                height: "1080px",
                                transform: `scale(${ytStageScale})`,
                                transformOrigin: "center center",
                                flexShrink: 0
                              }}
                              className="relative flex items-center justify-center transition-all duration-300"
                            >
                              <iframe
                                ref={ytIframeRef}
                                id="mangueira-yt-iframe"
                                width="1920"
                                height="1080"
                                key={`${activeVideoSlot}-${getYouTubeVideoId(getActiveVideoUrl())}-${ytReloadKey}`}
                                src={`https://www.youtube.com/embed/${getYouTubeVideoId(getActiveVideoUrl())}?autoplay=1&mute=${ytInitialMuteRef.current ? 1 : 0}&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&controls=1&vq=hd1080&hd=1${typeof window !== "undefined" ? `&origin=${encodeURIComponent(window.location.origin)}` : ""}`}
                                title={getActiveVideoTitle()}
                                onLoad={() => {
                                  triggerQualityAutoPulse("hd1080");
                                }}
                                className="w-[1920px] h-[1080px] border-0 select-none pointer-events-auto"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                style={{
                                  imageRendering: "-webkit-optimize-contrast"
                                }}
                              />
                            </div>

                            {/* Extensão 1080p Only Lock Badge */}
                            {force1080pOnly && isYouTubeUrl(getActiveVideoUrl()) && !hasStarted && (
                              <div className="absolute top-2.5 left-2.5 z-30 hidden sm:flex items-center gap-2 bg-[#022B1D]/95 px-3 py-1.5 border-2 border-[#39E75F] select-none">
                                <PixelShieldIcon className="w-4 h-4 text-[#39E75F] shrink-0" />
                                <span className="text-xs font-display font-bold text-[#A3FF12] uppercase whitespace-nowrap leading-none">
                                  1080p Full HD
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerQualityAutoPulse("hd1080");
                                    setAiResponseText("Resolução 1080p Full HD aplicada no reprodutor.");
                                  }}
                                  className="text-emerald-200 hover:text-white p-0.5 cursor-pointer ml-0.5"
                                  title="Reaplicar comando 1080p"
                                >
                                  <PixelResetIcon className="w-3.5 h-3.5 text-[#00D9FF]" />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <video
                            key={activeVideoSlot}
                            ref={videoRef}
                            src={getActiveVideoUrl()}
                            className={`w-full h-full ${videoFit === "contain" ? "object-contain" : "object-cover"} transition-all duration-500`}
                            autoPlay
                            muted={videoMuted}
                            playsInline
                            webkit-playsinline="true"
                            onEnded={handleVideoEnded}
                            onError={() => {
                              setVideoPlayError("Não foi possível reproduzir este vídeo.");
                            }}
                          />
                        )}

                        {/* Video Controls bar inside iframe overlay */}
                        {!isIntroSpecialVideo && (
                          <div className="absolute bottom-3 left-3 z-10 bg-[#022B1D]/95 border-2 border-[#00D9FF] text-white text-xs font-display px-2.5 py-1 flex items-center gap-2">
                            <span className="font-bold text-[#A3FF12]">1080p HD</span>
                            <span className="text-[#00D9FF]">·</span>
                            <span className="text-emerald-100 text-[11px]">{isYouTubeUrl(getActiveVideoUrl()) ? "Qualidade Ativa" : "Mídia Local"}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-7 text-center max-w-sm flex flex-col items-center gap-4 bg-[#022B1D]/92 text-emerald-100 pixel-panel-cyan">
                        <div className="w-16 h-16 bg-[#064E32] border-2 border-[#39E75F] flex items-center justify-center animate-pulse">
                          <PixelComputerIcon className="w-8 h-8 text-[#A3FF12]" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-display font-bold text-base text-white uppercase tracking-wider">Nenhum Vídeo Carregado nesta Rota</h4>
                          <p className="text-xs text-emerald-100/85 leading-relaxed font-sans">
                            Vá no menu de <span className="text-[#00D9FF] font-bold cursor-pointer underline" onClick={() => setActiveTab("settings")}>Configurações</span> para inserir o link do YouTube ou carregar arquivos.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Sub-system Alerts inside screen */}
                    {videoPlayError && (
                      <div className="absolute inset-0 bg-[#022B1D]/95 flex flex-col items-center justify-center p-5 text-center z-10 border-[3px] border-red-400">
                        <AlertTriangle className="w-8 h-8 text-red-400 mb-2" />
                        <span className="text-xs font-display font-bold text-red-300 uppercase tracking-wider block">Falha de Carregamento</span>
                        <p className="text-xs text-emerald-50/90 max-w-xs mt-1.5 leading-relaxed font-sans">
                          {videoPlayError}
                        </p>
                        <button
                          type="button"
                          onClick={() => setVideoPlayError("")}
                          className="pixel-btn mt-4 min-h-[40px] px-4 py-2 bg-[#064E32] text-[#A3FF12] hover:bg-[#39E75F] hover:text-[#022B1D] text-xs font-display font-bold uppercase border-2 border-[#39E75F] cursor-pointer"
                        >
                          Ignorar
                        </button>
                      </div>
                    )}
                    
                    {/* Quality & Resolution Indicator on Bottom Left (Ocultado durante o vídeo) */}
                    {(hasStarted && videoFinished && experienceStage === "ready") && (
                      <div className="absolute bottom-3 left-3 z-10 hidden xs:flex items-center gap-1.5 bg-[#022B1D]/95 px-2.5 py-1 border-2 border-[#00D9FF] text-[10px] font-display pointer-events-none">
                        <span className="w-2 h-2 bg-[#A3FF12] animate-pixel-blink" />
                        <span className="text-[#A3FF12] font-bold uppercase">1080p HD AUTO</span>
                        <span className="text-[#00D9FF]">·</span>
                        <span className="text-emerald-100 font-bold uppercase truncate max-w-[130px] sm:max-w-[200px]">
                          {isYouTubeUrl(getActiveVideoUrl()) ? "Ajuste 1080p Automático" : getActiveVideoTitle()}
                        </span>
                      </div>
                    )}

                    {/* Active Route Slot Indicators on the bottom right corner (Apenas após Intro 2) */}
                    {(hasStarted && videoFinished && experienceStage === "ready") && (
                      <div className="absolute bottom-3 right-3 z-10 flex flex-wrap gap-1 bg-[#022B1D]/95 p-1.5 border-2 border-[#39E75F] text-[10px] font-display max-w-[240px]">
                        <button
                          type="button"
                          onClick={() => triggerVideoSlot("intro")}
                          disabled={!introUrl}
                          className={`px-2 py-0.5 font-bold uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border ${activeVideoSlot === "intro" ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]" : "border-transparent text-emerald-200/80 hover:text-white"}`}
                          title="Ir para a Intro 1 em tela cheia"
                        >
                          Intro 1
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerVideoSlot("intro2")}
                          disabled={!intro2Url}
                          className={`px-2 py-0.5 font-bold uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border ${activeVideoSlot === "intro2" ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]" : "border-transparent text-emerald-200/80 hover:text-white"}`}
                          title="Ir para a Intro 2 em tela cheia"
                        >
                          Intro 2
                        </button>
                        {questions.map((q, idx) => {
                          const isUsed = usedTriggerIds.includes(q.id);
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => triggerVideoSlot(q.id)}
                              disabled={!q.videoUrl}
                              className={`px-2 py-0.5 font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer border ${
                                activeVideoSlot === q.id 
                                  ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]" 
                                  : isUsed
                                  ? "border-transparent text-emerald-200/40 line-through hover:text-emerald-100"
                                  : "border-transparent text-emerald-200/80 hover:text-white"
                              }`}
                              title={isUsed ? `Canal ${idx + 1} (Já utilizado nesta sessão)` : `Canal da Pergunta ${idx + 1} em tela cheia`}
                            >
                              Q{idx + 1}{isUsed ? "✓" : ""}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Floating Voice & Quick Control Dock when in Fullscreen (Apenas ao liberar os gatilhos) */}
                    {isFullscreen && videoFinished && experienceStage === "ready" && (
                      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-[#022B1D]/95 px-4 py-2 pixel-panel-cyan max-w-[95vw]">
                        <button
                          type="button"
                          onClick={toggleListening}
                          className={`pixel-btn flex items-center gap-1.5 px-3.5 py-2 font-display text-xs font-bold uppercase border-2 cursor-pointer ${
                            isListening
                              ? "bg-[#00D9FF] text-[#022B1D] border-white animate-pulse"
                              : "bg-[#39E75F] text-[#022B1D] border-[#A3FF12] hover:bg-[#A3FF12]"
                          }`}
                        >
                          {isListening ? <PixelMicOffIcon className="w-3.5 h-3.5" /> : <PixelMicIcon className="w-3.5 h-3.5" />}
                          <span>{isListening ? "Ouvindo..." : "Falar"}</span>
                        </button>
                        
                        <div className="h-4 w-0.5 bg-[#168447]" />

                        <button
                          type="button"
                          onClick={handleReplayVideo}
                          className="text-emerald-200/90 hover:text-[#00D9FF] p-1.5 border border-transparent hover:border-[#00D9FF] transition-colors cursor-pointer"
                          title="Rever Vídeo"
                        >
                          <PixelResetIcon className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setVideoFit(prev => prev === "cover" ? "contain" : "cover")}
                          className="text-emerald-100 hover:text-[#A3FF12] text-[10px] font-display font-bold uppercase px-2.5 py-1 border-2 border-[#168447] hover:border-[#A3FF12] cursor-pointer"
                          title="Alternar Encaixe de Vídeo"
                        >
                          {videoFit === "cover" ? "Preenchido" : "Original"}
                        </button>

                        <div className="h-4 w-0.5 bg-[#168447]" />

                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className="pixel-btn flex items-center gap-1 text-emerald-100 hover:text-white text-[10px] font-display font-bold uppercase bg-[#064E32] px-2.5 py-1 border-2 border-[#39E75F] cursor-pointer"
                          title="Sair da Tela Inteira"
                        >
                          <Minimize className="w-3.5 h-3.5 text-[#39E75F]" />
                          <span>Sair</span>
                        </button>
                      </div>
                    )}

                  </div>

                </div>

            </div>

            {/* TELA DE TRANSIÇÃO AO FINALIZAR A INTRO 1: BOTÃO "INICIAR EXPERIÊNCIA" (Fora do videoContainerRef para nunca sofrer recorte ou colapso de altura) */}
            {videoFinished && experienceStage === "intro1_ended" && (
              <div className="fixed inset-0 z-50 w-screen h-[100dvh] bg-[#022B1D]/97 pixel-dither-bg cyber-grid flex flex-col justify-between items-center p-4 sm:p-8 select-none overflow-y-auto animate-fade-in text-white">
                {/* Top Bar */}
                <div className="w-full max-w-5xl flex items-center justify-between gap-3 border-b-[3px] border-[#39E75F] pb-3 shrink-0">
                  <div className="flex items-center gap-3">
                    <img
                      src={RAIZES_LOGO_SRC}
                      alt="Logo Raízes Digitais"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 bg-transparent border-0 shadow-none pixel-art"
                    />
                    <div className="flex flex-col">
                      <span className="font-display font-bold text-base sm:text-lg text-white uppercase tracking-wide leading-none">
                        <span className="text-[#A3FF12]">Raízes</span> Digitais
                      </span>
                      <span className="text-xs font-display text-[#00D9FF] mt-1 leading-none">
                        Introdução Inicial Concluída · Etapa 1 de 2
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("settings");
                      exitFullscreenAuto();
                    }}
                    className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[#064E32] hover:bg-[#00D9FF] hover:text-[#022B1D] border-2 border-[#00D9FF] text-white font-display text-xs font-bold uppercase cursor-pointer"
                    title="Abrir configurações dos vídeos"
                  >
                    <PixelGearIcon className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">Configurações</span>
                  </button>
                </div>

                {/* Center Pixel Hero Card with Taya + Transparent Logo + INICIAR EXPERIÊNCIA */}
                <div className="w-full max-w-4xl my-auto py-6">
                  <div className="relative bg-[#064E32]/65 pixel-panel p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <span className="absolute top-0 left-0 w-3 h-3 bg-[#00D9FF] pointer-events-none" aria-hidden="true" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#00D9FF] pointer-events-none" aria-hidden="true" />

                    <div className="md:col-span-5 flex justify-center">
                      <TayaPortrait state="idle" size="panel" statusLabel="TAYA · AGUARDANDO VOCÊ" />
                    </div>

                    <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left gap-5">
                      <img
                        src={RAIZES_LOGO_SRC}
                        alt="Logo Raízes Digitais"
                        referrerPolicy="no-referrer"
                        className="w-28 h-28 sm:w-32 sm:h-32 object-contain bg-transparent border-0 shadow-none pixel-art"
                      />

                      <div className="space-y-2">
                        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#A3FF12] uppercase tracking-wide leading-tight [text-wrap:balance]">
                          Pronto para começar?
                        </h2>
                        <p className="text-sm text-emerald-50/95 font-sans leading-relaxed">
                          Avance para a preparação da experiência antes de conversar e explorar os biomas com a assistente Taya.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 w-full">
                        <button
                          type="button"
                          onClick={handleStartExperience}
                          className="pixel-btn-primary min-h-[52px] px-8 py-3.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display font-bold text-base uppercase tracking-wider border-[3px] border-[#A3FF12] cursor-pointer flex items-center gap-2.5 group whitespace-nowrap leading-none"
                        >
                          <PixelPlayIcon className="w-5 h-5 shrink-0" />
                          <span>INICIAR EXPERIÊNCIA</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleReplayVideo}
                          className="pixel-btn min-h-[46px] flex items-center gap-2 px-4 py-2.5 bg-[#022B1D] hover:bg-[#064E32] border-2 border-[#00D9FF] text-[#00D9FF] hover:text-white font-display text-xs font-bold uppercase cursor-pointer"
                        >
                          <PixelResetIcon className="w-4 h-4 shrink-0" />
                          <span>Rever Intro 1</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="w-full max-w-5xl text-center text-xs font-display text-emerald-200/80 border-t-2 border-[#168447] pt-3 shrink-0">
                  Raízes Digitais · Clique em INICIAR EXPERIÊNCIA para avançar para a Intro 2
                </div>
              </div>
            )}

            {/* TELA PRINCIPAL DA ASSISTENTE VIRTUAL TAYA (Prioridade: Taya + Perguntas no topo | Biomas & Tecnologias abaixo) */}
            {videoFinished && experienceStage === "ready" && (
              <div className="fixed inset-0 z-50 w-screen h-[100dvh] bg-[#022B1D]/97 pixel-dither-bg cyber-grid flex flex-col items-center p-3 sm:p-5 md:p-6 select-none overflow-y-auto animate-fade-in text-white">
                <div className="w-full max-w-7xl flex flex-col gap-5 pb-6">

                  {/* Top Pixel HUD Bar + Acesso Compacto ao Pixel Run */}
                  <div className="w-full flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#39E75F] pb-3 shrink-0">
                    <div className="flex items-center gap-3">
                      <img
                        src={RAIZES_LOGO_SRC}
                        alt="Logo Raízes Digitais"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 bg-transparent border-0 shadow-none pixel-art"
                      />
                      <div className="flex flex-col">
                        <span className="font-display font-bold text-base sm:text-xl text-white uppercase tracking-wide leading-none">
                          <span className="text-[#A3FF12]">Raízes</span> Digitais <span className="text-[#00D9FF]">·</span> Taya
                        </span>
                        <span className="text-xs font-display text-[#00D9FF] mt-1 leading-none">
                          {tayaVisualState === "listening"
                            ? "Ouvindo você pelo microfone..."
                            : tayaVisualState === "thinking"
                            ? "Processando comando..."
                            : activeVideoSlot === "intro2"
                            ? "Experiência liberada · Escolha uma pergunta ou fale com a Taya"
                            : `${questions.length} perguntas disponíveis · Bioma ${activeBiome.name}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("settings");
                          exitFullscreenAuto();
                        }}
                        className="pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[#064E32] hover:bg-[#00D9FF] hover:text-[#022B1D] border-2 border-[#00D9FF] text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
                        title="Abrir configurações para editar ou adicionar gatilhos"
                      >
                        <PixelGearIcon className="w-4 h-4 shrink-0" />
                        <span className="hidden sm:inline">Configurações</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        className={`pixel-btn min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 border-2 font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap ${
                          isFullscreen
                            ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                            : "bg-[#064E32] hover:bg-[#168447] border-[#39E75F] text-white"
                        }`}
                        title={isFullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"}
                      >
                        {isFullscreen ? <Minimize className="w-4 h-4 shrink-0" /> : <PixelFullscreenIcon className="w-4 h-4 shrink-0" />}
                        <span className="hidden sm:inline">{isFullscreen ? "Sair" : "Tela Cheia"}</span>
                      </button>
                    </div>
                  </div>

                  {/* 1. ÁREA PRINCIPAL – TAYA (Coluna Esquerda) + PERGUNTAS PRÉ-CONFIGURADAS (Topo ao lado da Taya) */}
                  <section aria-label="Interação principal com a assistente Taya" className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

                    {/* LEFT COLUMN: Taya Pixel Sprite + Voz + Campo de Digitação */}
                    <div className="lg:col-span-4 bg-[#064E32]/65 pixel-panel p-4 sm:p-5 flex flex-col justify-between gap-3.5 relative overflow-hidden">
                      <TayaPortrait
                        state={tayaVisualState}
                        size="panel"
                        subtitle={realtimeSpeech ? `"${realtimeSpeech}"` : aiResponseText}
                      />

                      <div className="flex flex-col gap-3">
                        {/* Primary Voice Activation CTA */}
                        <button
                          type="button"
                          onClick={toggleListening}
                          className={`w-full min-h-[52px] py-3 px-4 border-[3px] font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer ${
                            isListening || isRecordingMedia
                              ? "pixel-btn bg-[#00D9FF] text-[#022B1D] border-white animate-pixel-blink"
                              : isAnalyzing || isTranscribing
                              ? "pixel-btn bg-[#A3FF12] text-[#022B1D] border-white"
                              : "pixel-btn-primary bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                          }`}
                        >
                          {isListening || isRecordingMedia ? (
                            <>
                              <PixelMicOffIcon className="w-5 h-5 shrink-0" />
                              <span>Ouvindo... ({recordingDuration}s)</span>
                            </>
                          ) : isAnalyzing || isTranscribing ? (
                            <PixelLoader label="Pensando na resposta..." />
                          ) : (
                            <>
                              <PixelMicIcon className="w-5 h-5 shrink-0" />
                              <span>Falar com Taya</span>
                            </>
                          )}
                        </button>

                        {/* Optional Text Input */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (inputText.trim()) {
                              handleIncomingCommand(inputText);
                            }
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Ou digite uma pergunta..."
                            className="flex-1 min-w-0 min-h-[42px] bg-[#022B1D] border-2 border-[#168447] focus:border-[#00D9FF] px-3 py-2 text-xs text-white placeholder-emerald-200/50 font-sans focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={!inputText.trim() || isAnalyzing}
                            className="pixel-btn min-h-[42px] px-3.5 bg-[#064E32] hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#022B1D] border-2 border-[#00D9FF] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                            title="Enviar pergunta"
                            aria-label="Enviar pergunta"
                          >
                            <PixelSendIcon className="w-4 h-4" />
                          </button>
                        </form>

                        {(realtimeSpeech || lastSpeechDetected || speechError) && (
                          <div className={`text-xs font-mono px-3 py-2 border-2 ${
                            speechError
                              ? "bg-red-950/80 border-red-400 text-red-200"
                              : "bg-[#022B1D] border-[#00D9FF] text-[#00D9FF]"
                          }`}>
                            {speechError
                              ? speechError
                              : realtimeSpeech
                              ? `Captando voz: "${realtimeSpeech}"`
                              : `Último comando: "${lastSpeechDetected}"`}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* RIGHT COLUMN (TOPO): Perguntas Pré-Configuradas em Destaque ao Lado da Taya */}
                    <div className="lg:col-span-8 bg-[#022B1D]/95 pixel-panel p-4 sm:p-6 flex flex-col justify-between gap-4 relative">
                      <span className="absolute top-0 left-0 w-3 h-3 bg-[#A3FF12] pointer-events-none" aria-hidden="true" />
                      <span className="absolute top-0 right-0 w-3 h-3 bg-[#00D9FF] pointer-events-none" aria-hidden="true" />

                      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#39E75F]/70 pb-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs font-display text-[#00D9FF] uppercase tracking-wider">
                            <PixelSpeechIcon className="w-4 h-4 shrink-0 text-[#A3FF12]" />
                            <span>Sugestões de interação · {questions.length} canais ativos</span>
                          </div>
                          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#A3FF12] tracking-wide uppercase leading-tight [text-wrap:balance]">
                            {activeVideoSlot === "intro2"
                              ? "Pergunte para a Taya ou escolha um cartão"
                              : "Perguntas pré-configuradas"}
                          </h2>
                          <p className="text-xs sm:text-sm text-emerald-50/90 font-sans">
                            Fale uma das perguntas no microfone ou clique em <strong className="text-[#A3FF12]">Assistir</strong> para abrir a resposta em vídeo.
                          </p>
                        </div>
                      </div>

                      {/* Destaque das Perguntas em Grade 2x2 Visível sem Rolagem Oculta */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1 items-stretch">
                        {questions.map((q, idx) => {
                          const isViewed = viewedSlots.includes(q.id);
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => triggerVideoSlot(q.id)}
                              disabled={!q.videoUrl}
                              className={`pixel-btn w-full h-full relative p-4 text-left cursor-pointer border-2 flex items-center justify-between gap-3 select-none group ${
                                isViewed
                                  ? "bg-[#022B1D] hover:bg-[#064E32] border-[#168447] hover:border-[#00D9FF]"
                                  : "bg-[#064E32]/90 hover:bg-[#168447]/75 border-[#39E75F] hover:border-[#A3FF12]"
                              }`}
                            >
                              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div className="w-12 h-12 bg-[#022B1D] border-2 border-[#00D9FF] flex items-center justify-center group-hover:bg-[#39E75F] group-hover:border-[#A3FF12] shrink-0 transition-colors">
                                  {renderTriggerTopicIcon(q.phrase, "w-6 h-6 shrink-0")}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 text-xs font-display text-emerald-200/85 mb-1">
                                    <span>Pergunta {idx + 1}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className={isViewed ? "text-emerald-300/75" : "text-[#A3FF12] font-bold"}>
                                      {isViewed ? "Já assistida" : "Disponível"}
                                    </span>
                                  </div>
                                  <div className="font-display font-bold text-sm sm:text-base text-white group-hover:text-[#A3FF12] leading-snug">
                                    "{q.phrase}"
                                  </div>
                                  <div className="text-[11px] font-mono text-[#00D9FF]/90 truncate mt-1">
                                    {q.videoName || "Vídeo 1080p HD"}
                                  </div>
                                </div>
                              </div>

                              <span className="shrink-0 text-xs font-display font-bold uppercase px-3 py-2.5 bg-[#39E75F] text-[#022B1D] border-2 border-[#A3FF12] flex items-center gap-1.5 group-hover:bg-[#A3FF12] whitespace-nowrap">
                                <PixelPlayIcon className="w-3.5 h-3.5 shrink-0" />
                                <span>Assistir</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Controles de Reprodução & Fluxo de Vídeos */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t-2 border-[#168447]">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleReplayVideo}
                            className="pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 bg-[#064E32] border-2 border-[#39E75F] hover:border-[#00D9FF] text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
                          >
                            <PixelResetIcon className="w-4 h-4 text-[#00D9FF] shrink-0" />
                            <span>Rever Vídeo Atual</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => triggerVideoSlot("intro")}
                            className="pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 bg-[#064E32] border-2 border-[#39E75F] hover:border-[#A3FF12] text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
                          >
                            <PixelPlayIcon className="w-4 h-4 text-[#A3FF12] shrink-0" />
                            <span>Reiniciar Intros</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setViewedSlots([]);
                              setUsedTriggerIds([]);
                              try { localStorage.removeItem("eco_used_trigger_ids"); } catch (_) {}
                              setAiResponseText("Gatilhos reiniciados. Todos os comandos estão disponíveis novamente.");
                            }}
                            className="pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 bg-[#064E32] hover:bg-[#168447] border-2 border-[#168447] hover:border-[#39E75F] text-emerald-100 hover:text-white font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
                          >
                            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                            <span>Zerar Ciclo</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab("settings");
                              exitFullscreenAuto();
                            }}
                            className="pixel-btn min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 bg-[#064E32] hover:bg-[#39E75F] text-[#A3FF12] hover:text-[#022B1D] border-2 border-[#39E75F] font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
                          >
                            <PixelGearIcon className="w-4 h-4 shrink-0" />
                            <span>Gerenciar Gatilhos</span>
                          </button>
                        </div>
                      </div>
                    </div>

                  </section>

                  {/* 2. ÁREA SECUNDÁRIA (Abaixo da interação principal): BIOMAS E TECNOLOGIAS + CARD PIXEL RUN */}
                  <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <section aria-label="Exploração de biomas e tecnologias" className="lg:col-span-9 bg-[#064E32]/45 pixel-panel-cyan p-4 sm:p-5 flex flex-col justify-between gap-4">
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b-2 border-[#168447]/80 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#022B1D] border-2 border-[#00D9FF] flex items-center justify-center shrink-0">
                            {renderBiomeIcon(activeBiome.id, "w-6 h-6")}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-xs font-display text-[#00D9FF]">
                              <span>Biomas &amp; Tecnologias</span>
                              <span aria-hidden="true">·</span>
                              <span>{activeBiome.badgeText}</span>
                            </div>
                            <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-tight">
                              Bioma {activeBiome.name} — <span className="text-[#A3FF12] text-sm sm:text-base">{activeBiome.subtitle}</span>
                            </h3>
                          </div>
                        </div>

                        {/* Seleção dos 5 Biomas */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 shrink-0">
                          {BIOME_DEFINITIONS.map((biome) => {
                            const isActive = biome.id === activeBiome.id;
                            return (
                              <button
                                key={biome.id}
                                type="button"
                                onClick={() => setSelectedBiome(biome.id)}
                                className={`pixel-btn min-h-[38px] px-2.5 py-1.5 font-display text-xs font-bold uppercase cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap border-2 ${
                                  isActive
                                    ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                                    : "bg-[#022B1D] text-emerald-100 border-[#168447] hover:border-[#00D9FF] hover:text-[#00D9FF]"
                                }`}
                              >
                                {renderBiomeIcon(biome.id, "w-4 h-4 shrink-0")}
                                <span className="truncate">{biome.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch flex-1">
                        {/* Cenário Visual Pixel Art + Informações do Bioma Selecionado */}
                        <div className="xl:col-span-7 flex flex-col justify-between gap-3">
                          <BiomeScenePixel biomeId={activeBiome.id} />

                          <p className="text-xs sm:text-sm text-emerald-50/95 font-sans leading-relaxed">
                            {activeBiome.description}
                          </p>

                          <div className="pt-2 border-t-2 border-[#168447]/60 flex flex-wrap items-center gap-2 text-xs font-display text-emerald-100/90">
                            <span className="text-[#00D9FF] font-bold">Elementos do bioma:</span>
                            {activeBiome.elements.map((el, i) => (
                              <React.Fragment key={el}>
                                {i > 0 && <span className="text-[#39E75F]" aria-hidden="true">·</span>}
                                <span>{el}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        {/* Tecnologias e Preservação Ambiental */}
                        <div className="xl:col-span-5 bg-[#022B1D]/85 border-2 border-[#168447] p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                          <div className="flex items-center justify-between gap-2 border-b-2 border-[#168447]/70 pb-2">
                            <span className="font-display font-bold text-sm uppercase text-[#00D9FF] tracking-wide">
                              Tecnologias na Preservação
                            </span>
                            <span className="text-[11px] font-display text-[#A3FF12]">
                              {activeBiome.name}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
                            <div className="bg-[#064E32]/55 border-2 border-[#168447] p-2.5 flex items-start gap-2.5">
                              <div className="w-8 h-8 bg-[#022B1D] border border-[#00D9FF] flex items-center justify-center shrink-0">
                                <PixelChipIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-white uppercase">Sensores</div>
                                <p className="text-[11px] text-emerald-100/85 font-sans leading-snug">
                                  Medem temperatura, umidade e focos de calor em tempo real.
                                </p>
                              </div>
                            </div>

                            <div className="bg-[#064E32]/55 border-2 border-[#168447] p-2.5 flex items-start gap-2.5">
                              <div className="w-8 h-8 bg-[#022B1D] border border-[#00D9FF] flex items-center justify-center shrink-0">
                                <PixelDroneIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-white uppercase">Drones</div>
                                <p className="text-[11px] text-emerald-100/85 font-sans leading-snug">
                                  Sobrevoam áreas extensas para mapear e proteger a floresta.
                                </p>
                              </div>
                            </div>

                            <div className="bg-[#064E32]/55 border-2 border-[#168447] p-2.5 flex items-start gap-2.5">
                              <div className="w-8 h-8 bg-[#022B1D] border border-[#00D9FF] flex items-center justify-center shrink-0">
                                <PixelBinocularsIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-white uppercase">Câmeras Inteligentes</div>
                                <p className="text-[11px] text-emerald-100/85 font-sans leading-snug">
                                  Registram a fauna silvestre e detectam invasões na reserva.
                                </p>
                              </div>
                            </div>

                            <div className="bg-[#064E32]/55 border-2 border-[#168447] p-2.5 flex items-start gap-2.5">
                              <div className="w-8 h-8 bg-[#022B1D] border border-[#00D9FF] flex items-center justify-center shrink-0">
                                <PixelAntennaIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-white uppercase">Placas Solares</div>
                                <p className="text-[11px] text-emerald-100/85 font-sans leading-snug">
                                  Geram energia limpa para manter as estações de pesquisa ativas.
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t-2 border-[#168447]/60 flex items-center gap-2 text-xs text-emerald-100/90 font-sans">
                            <PixelShieldIcon className="w-4 h-4 text-[#39E75F] shrink-0" />
                            <span>
                              <strong className="text-[#A3FF12] font-display uppercase">Preservação ambiental:</strong> Monitoramento contínuo para conservar a biodiversidade do bioma {activeBiome.name}.
                            </span>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Card Completo PIXEL RUN na Aba Principal */}
                    <aside aria-label="Mini game Pixel Run" className="lg:col-span-3 w-full">
                      {renderPixelRunCard()}
                    </aside>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: AJUSTES DA CENTRAL (Painel Pixel Art 16-bit Raízes Digitais) */}
        {activeTab === "settings" && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="relative bg-[#022B1D]/95 pixel-panel p-5 sm:p-6 text-left flex flex-col gap-6 text-zinc-100 overflow-hidden">
              {/* Pixel Circuit Corners */}
              <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t-[3px] border-l-[3px] border-[#00D9FF] pointer-events-none" aria-hidden="true" />
              <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t-[3px] border-r-[3px] border-[#00D9FF] pointer-events-none" aria-hidden="true" />
              
              {/* Header section with clean Pixel typography & controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-[3px] border-[#168447] pb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={RAIZES_LOGO_SRC}
                    alt="Logo Raízes Digitais"
                    referrerPolicy="no-referrer"
                    className="pixel-art w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0 bg-transparent border-0 shadow-none"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs font-display text-[#00D9FF]">
                      <span className="font-bold uppercase tracking-wider">Raízes Digitais</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A3FF12] font-bold uppercase">Painel de Controle</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-display font-bold text-white uppercase tracking-wide mt-0.5 text-glow-emerald">
                      Configuração de Canais, Biomas e Voz
                    </h2>
                    <p className="text-xs text-emerald-100/85 mt-0.5 font-sans">
                      Gerencie introduções, cenários pixelados dos biomas e comandos da assistente Taya.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={resetAllTriggers}
                    className="pixel-btn min-h-[40px] flex items-center gap-1.5 bg-[#064E32] hover:bg-[#168447] text-emerald-100 hover:text-white text-xs font-bold px-3.5 py-2 border-2 border-[#39E75F] hover:border-[#00D9FF] cursor-pointer font-display uppercase"
                  >
                    <PixelResetIcon className="w-4 h-4 text-[#00D9FF]" />
                    <span>Redefinir</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("chat")}
                    className="pixel-btn-primary min-h-[40px] flex items-center gap-1.5 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] text-xs font-bold px-4 py-2 border-2 border-[#022B1D] cursor-pointer uppercase font-display tracking-wider"
                  >
                    <span>Concluído</span>
                    <PixelArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 12-Column Grid Layout for Settings Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Side: System, Biomes & Intro Flow (Col Span: 4) */}
                <div className="lg:col-span-4 space-y-5">

                  {/* Card 0: Biomas & Identidade Visual Pixel Art */}
                  <div className="bg-[#064E32]/45 pixel-panel-cyan p-4 flex flex-col gap-3 text-left">
                    <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                      <span className="text-xs font-display font-bold text-[#00D9FF] uppercase tracking-wide flex items-center gap-1.5">
                        {renderBiomeIcon(activeBiome.id, "w-4 h-4")}
                        <span>Bioma em Destaque</span>
                      </span>
                      <span className="text-xs font-display font-bold text-[#A3FF12] uppercase">
                        {activeBiome.name}
                      </span>
                    </div>
                    <BiomeScenePixel biomeId={activeBiome.id} />
                    <p className="text-[11px] text-emerald-100/85 leading-relaxed font-sans">
                      Escolha o bioma pixelado exibido no painel da assistente Taya sem alterar seus gatilhos ou vídeos cadastrados.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
                      {BIOME_DEFINITIONS.map((biome) => {
                        const isSelected = biome.id === selectedBiome;
                        return (
                          <button
                            key={biome.id}
                            type="button"
                            onClick={() => setSelectedBiome(biome.id)}
                            className={`pixel-btn min-h-[38px] px-2.5 py-1.5 font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer border-2 uppercase ${
                              isSelected
                                ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                                : "bg-[#022B1D] text-emerald-100 border-[#168447] hover:border-[#00D9FF] hover:text-[#00D9FF]"
                            }`}
                          >
                            {renderBiomeIcon(biome.id, "w-4 h-4 shrink-0")}
                            <span className="truncate">{biome.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* Card 1: Intro 1 Video config */}
                  <div className="bg-[#064E32]/40 pixel-panel-dark p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                          <PixelComputerIcon className="w-4 h-4 text-[#00D9FF]" />
                          Intro 1 — Boas-vindas
                        </span>
                        {introUrl && (
                          <span className={`text-[9px] px-1.5 py-0.5 font-bold font-display border uppercase ${
                            isYouTubeUrl(introUrl)
                              ? "bg-red-900/50 text-red-300 border-red-400"
                              : "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                          }`}>
                            {isYouTubeUrl(introUrl) ? "YOUTUBE" : "ATIVO"}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-normal mt-2 font-sans">
                        Reproduzido após clicar em FALAR COM TAYA. Ao finalizar, exibe o botão INICIAR EXPERIÊNCIA.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {/* URL Input */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-emerald-200/85 uppercase font-display font-bold flex items-center justify-between">
                          <span>URL do Vídeo (YouTube / Web):</span>
                          {isYouTubeUrl(introUrl) && (
                            <span className="text-[9px] text-red-400 font-bold">YouTube detectado</span>
                          )}
                        </label>
                        <input
                          type="text"
                          placeholder="https://www.youtube.com/watch?v=... ou link .mp4"
                          value={introUrl}
                          onChange={(e) => handleUrlChange("intro", e.target.value)}
                          className="w-full bg-[#022B1D] border-2 border-[#168447] focus:border-[#A3FF12] px-2.5 py-1.5 text-[11px] text-zinc-100 placeholder-emerald-200/40 font-mono focus:outline-none"
                        />
                      </div>

                      {/* File upload or restore default URL buttons */}
                      <div className="flex items-center gap-2">
                        <label className="flex-1 border-2 border-dashed border-[#168447] hover:border-[#39E75F] bg-[#022B1D] p-2 text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 min-h-[38px]">
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileChange("intro", file);
                            }}
                            className="hidden"
                          />
                          <PixelUploadIcon className="w-3.5 h-3.5 text-[#39E75F] shrink-0" />
                          <span className="text-emerald-100/85 font-display text-[10px] truncate uppercase">
                            {introName && !introUrl?.startsWith("http") ? introName : "Arquivo local"}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleUrlChange("intro", DEFAULT_INTRO_URL)}
                          className="pixel-btn px-2.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#168447] text-emerald-100 hover:text-[#A3FF12] text-[10px] font-display font-bold uppercase shrink-0 cursor-pointer"
                          title={`Restaurar vídeo oficial da apresentação: ${DEFAULT_INTRO_URL} (1080p HD)`}
                        >
                          Padrão YouTube
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (introUrl) {
                            triggerVideoSlot("intro");
                            setActiveTab("chat");
                          }
                        }}
                        disabled={!introUrl}
                        className="pixel-btn w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#39E75F] text-emerald-100 hover:text-[#A3FF12] disabled:opacity-35 disabled:pointer-events-none cursor-pointer font-bold font-display text-[10px] uppercase"
                      >
                        <PixelPlayIcon className="w-3.5 h-3.5" />
                        <span>Visualizar Intro 1 em Tela Cheia</span>
                      </button>
                    </div>
                  </div>

                  {/* Card 1B: Intro 2 Video config */}
                  <div className="bg-[#064E32]/40 pixel-panel-dark p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                          <PixelComputerIcon className="w-4 h-4 text-[#00D9FF]" />
                          Intro 2 — Preparação
                        </span>
                        {intro2Url && (
                          <span className={`text-[9px] px-1.5 py-0.5 font-bold font-display border uppercase ${
                            isYouTubeUrl(intro2Url)
                              ? "bg-red-900/50 text-red-300 border-red-400"
                              : "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                          }`}>
                            {isYouTubeUrl(intro2Url) ? "YOUTUBE" : "ATIVO"}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-normal mt-2 font-sans">
                        Reproduzido após clicar em INICIAR EXPERIÊNCIA. Ao terminar, libera automaticamente os gatilhos de perguntas e respostas.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[10px] text-emerald-200/85 uppercase font-display font-bold flex items-center justify-between">
                          <span>URL do Vídeo (YouTube / Web):</span>
                          {isYouTubeUrl(intro2Url) && (
                            <span className="text-[9px] text-red-400 font-bold">YouTube detectado</span>
                          )}
                        </label>
                        <input
                          type="text"
                          placeholder="https://www.youtube.com/watch?v=... ou link .mp4"
                          value={intro2Url}
                          onChange={(e) => handleUrlChange("intro2", e.target.value)}
                          className="w-full bg-[#022B1D] border-2 border-[#168447] focus:border-[#A3FF12] px-2.5 py-1.5 text-[11px] text-zinc-100 placeholder-emerald-200/40 font-mono focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="flex-1 border-2 border-dashed border-[#168447] hover:border-[#39E75F] bg-[#022B1D] p-2 text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 min-h-[38px]">
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileChange("intro2", file);
                            }}
                            className="hidden"
                          />
                          <PixelUploadIcon className="w-3.5 h-3.5 text-[#39E75F] shrink-0" />
                          <span className="text-emerald-100/85 font-display text-[10px] truncate uppercase">
                            {intro2Name && !intro2Url?.startsWith("http") ? intro2Name : "Arquivo local"}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => handleUrlChange("intro2", DEFAULT_INTRO2_URL)}
                          className="pixel-btn px-2.5 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#168447] text-emerald-100 hover:text-[#A3FF12] text-[10px] font-display font-bold uppercase shrink-0 cursor-pointer"
                          title="Restaurar URL padrão da Intro 2"
                        >
                          Padrão YouTube
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (intro2Url) {
                            triggerVideoSlot("intro2");
                            setActiveTab("chat");
                          }
                        }}
                        disabled={!intro2Url}
                        className="pixel-btn w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-[#064E32] hover:bg-[#168447] border-2 border-[#39E75F] text-emerald-100 hover:text-[#A3FF12] disabled:opacity-35 disabled:pointer-events-none cursor-pointer font-bold font-display text-[10px] uppercase"
                      >
                        <PixelPlayIcon className="w-3.5 h-3.5" />
                        <span>Visualizar Intro 2 em Tela Cheia</span>
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Plano de Fundo - Universo Pixel Raízes Digitais */}
                  <div className="bg-[#064E32]/45 pixel-panel-dark p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-emerald-100 uppercase tracking-wide flex items-center gap-1.5">
                          <PixelTreeIcon className="w-4 h-4 text-[#39E75F]" />
                          Cenário Floresta Pixel
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 font-bold font-display border uppercase ${
                          showBgImage 
                            ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]" 
                            : "bg-[#022B1D] text-emerald-200/60 border-[#168447]"
                        }`}>
                          {showBgImage ? "ATIVO" : "INATIVO"}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-normal mt-2 font-sans">
                        Cenário pixelado em camadas com floresta tropical, cachoeira, vegetação, arara, onça-pintada e drones.
                      </p>
                    </div>

                    {/* Preview Image with Pixel Art rendering */}
                    <div className="relative overflow-hidden border-2 border-[#39E75F] h-28 group">
                      <img 
                        src={TAYA_SCENE_SRC}
                        alt="Miniatura Cenário Pixel Art Raízes Digitais"
                        referrerPolicy="no-referrer"
                        className="pixel-art w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-[#022B1D]/45 flex items-end p-2 justify-between">
                        <span className="text-[10px] font-display font-bold text-white bg-[#022B1D]/90 px-2 py-0.5 border border-[#39E75F]">
                          Universo Pixel 16-bit
                        </span>
                        <span className="text-[10px] font-display font-bold text-[#A3FF12] bg-[#022B1D]/90 px-2 py-0.5 border border-[#00D9FF]">
                          {bgOpacity}% Opacidade
                        </span>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="space-y-3 pt-1">
                      {/* Toggle Button */}
                      <button
                        type="button"
                        onClick={() => setShowBgImage(prev => !prev)}
                        className={`pixel-btn w-full flex items-center justify-center gap-1.5 px-3 py-2 font-display font-bold text-xs uppercase cursor-pointer border-2 ${
                          showBgImage
                            ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                            : "bg-[#022B1D] text-emerald-200/80 border-[#168447] hover:text-white"
                        }`}
                      >
                        <PixelEyeIcon className="w-4 h-4" />
                        <span>{showBgImage ? "Ocultar Fundo" : "Ativar Fundo"}</span>
                      </button>

                      {/* Opacity Range Slider */}
                      {showBgImage && (
                        <div className="space-y-1.5 bg-[#022B1D]/80 p-2.5 border-2 border-[#168447]">
                          <div className="flex justify-between items-center text-[10px] font-display">
                            <span className="text-emerald-200/85">Transparência / Opacidade:</span>
                            <span className="text-[#A3FF12] font-bold">{bgOpacity}%</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="85"
                            step="5"
                            value={bgOpacity}
                            onChange={(e) => setBgOpacity(Number(e.target.value))}
                            className="w-full accent-[#39E75F] cursor-pointer"
                          />
                          <div className="flex justify-between text-[9px] font-mono text-emerald-200/65">
                            <span>10% Suave</span>
                            <span>35% Padrão</span>
                            <span>85% Vívido</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card 3: Otimização Mobile & Tela Inteira */}
                  <div className="bg-[#064E32]/45 pixel-panel-dark p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-emerald-100 uppercase tracking-wide flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-[#39E75F]" />
                          Modo Mobile & Tela Inteira
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 font-bold font-display border uppercase ${
                          videoFit === "cover"
                            ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                            : "bg-[#022B1D] text-emerald-200/60 border-[#168447]"
                        }`}>
                          {videoFit === "cover" ? "PREENCHER TELA" : "ORIGINAL"}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-normal mt-2 font-sans">
                        Ajuste para celulares: os vídeos se encaixam preenchendo a tela inteira sem bordas pretas.
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      {/* Encaixe de Vídeo */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-emerald-200/85 uppercase font-display font-bold block">
                          Formato de Exibição:
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setVideoFit("cover")}
                            className={`pixel-btn px-2.5 py-2 font-display text-[10px] font-bold uppercase cursor-pointer border-2 flex flex-col items-center gap-1 text-center ${
                              videoFit === "cover"
                                ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                : "bg-[#022B1D] text-emerald-200/75 border-[#168447] hover:text-white"
                            }`}
                          >
                            <PixelFullscreenIcon className="w-4 h-4" />
                            <span>Preencher Tela</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setVideoFit("contain")}
                            className={`pixel-btn px-2.5 py-2 font-display text-[10px] font-bold uppercase cursor-pointer border-2 flex flex-col items-center gap-1 text-center ${
                              videoFit === "contain"
                                ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                : "bg-[#022B1D] text-emerald-200/75 border-[#168447] hover:text-white"
                            }`}
                          >
                            <PixelComputerIcon className="w-4 h-4" />
                            <span>Original</span>
                          </button>
                        </div>
                      </div>

                      {/* Auto Fullscreen on Start Toggle (Stepped Square Pixel Toggle) */}
                      <div className="flex items-center justify-between p-2.5 bg-[#022B1D]/80 border-2 border-[#168447]">
                        <div className="space-y-0.5 pr-2">
                          <span className="text-[11px] font-display font-bold text-emerald-100 block">
                            Tela Cheia ao Iniciar no Mobile
                          </span>
                          <span className="text-[9px] font-sans text-emerald-200/70 block">
                            Abre o reprodutor em tela cheia automaticamente no celular
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMobileFullscreenAuto(prev => !prev)}
                          className={`w-10 h-5 transition-colors relative cursor-pointer border-2 border-[#39E75F] shrink-0 ${
                            mobileFullscreenAuto ? "bg-[#39E75F]" : "bg-[#022B1D]"
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 block absolute top-0.5 transition-all ${
                              mobileFullscreenAuto ? "left-5 bg-[#022B1D]" : "left-0.5 bg-emerald-200/70"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Test Fullscreen */}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("chat");
                          setTimeout(() => {
                            toggleFullscreen();
                          }, 100);
                        }}
                        className="pixel-btn w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-[#064E32] hover:bg-[#168447] text-emerald-100 hover:text-[#A3FF12] border-2 border-[#39E75F] font-display font-bold text-[10px] uppercase cursor-pointer"
                      >
                        <PixelFullscreenIcon className="w-4 h-4 text-[#39E75F]" />
                        <span>Visualizar em Tela Cheia</span>
                      </button>
                    </div>
                  </div>

                  {/* Card: Ajuste de Qualidade Inicial do Vídeo */}
                  <div className="bg-[#064E32]/45 pixel-panel-dark p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-emerald-100 uppercase tracking-wide flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-[#39E75F]" />
                          Qualidade Inicial do Vídeo
                        </span>
                        <span className="text-[9px] px-2 py-0.5 font-bold font-display border border-[#39E75F] bg-[#39E75F]/20 text-[#A3FF12] uppercase">
                          {preferredVideoQuality === "hd1080" ? "1080p FHD" :
                           preferredVideoQuality === "hd720" ? "720p HD" :
                           preferredVideoQuality === "large" ? "480p SD" :
                           preferredVideoQuality === "medium" ? "360p" : "AUTOMÁTICO"}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-normal mt-2 font-sans">
                        Escolha em qual resolução os vídeos devem começar automaticamente ao reproduzir os gatilhos ou apresentação.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-emerald-200/85 uppercase font-display font-bold block">
                          Resolução Padrão de Início:
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {[
                            { id: "hd1080", label: "1080p", badge: "Full HD", desc: "Máxima Nitidez" },
                            { id: "hd720", label: "720p", badge: "HD", desc: "Equilibrado" },
                            { id: "large", label: "480p", badge: "SD", desc: "Mais Leve" },
                            { id: "medium", label: "360p", badge: "Econômico", desc: "Pouca Banda" },
                            { id: "auto", label: "Auto", badge: "Dinâmico", desc: "Adaptativo" },
                          ].map((item) => {
                            const isSelected = preferredVideoQuality === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setPreferredVideoQuality(item.id as VideoQualityPreference);
                                  triggerQualityAutoPulse(item.id as VideoQualityPreference);
                                  setYtReloadKey(prev => prev + 1);
                                }}
                                className={`pixel-btn px-2.5 py-2 font-display flex flex-col items-start gap-1 cursor-pointer border-2 text-left whitespace-nowrap ${
                                  isSelected
                                    ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                    : "bg-[#022B1D] text-emerald-200/80 border-[#168447] hover:border-[#39E75F] hover:text-white"
                                }`}
                              >
                                <div className="flex items-center justify-between w-full gap-1">
                                  <span className="text-xs font-bold leading-none whitespace-nowrap">{item.label}</span>
                                  <span className={`text-[8px] px-1 py-0.5 font-bold uppercase whitespace-nowrap leading-none ${isSelected ? "bg-[#A3FF12] text-[#022B1D]" : "bg-[#064E32] text-emerald-200/80"}`}>
                                    {item.badge}
                                  </span>
                                </div>
                                <span className={`text-[9px] font-mono whitespace-nowrap leading-none ${isSelected ? "text-emerald-100" : "text-emerald-200/65"}`}>
                                  {item.desc}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-2.5 bg-[#022B1D]/80 border-2 border-[#168447] text-[10px] font-mono text-emerald-100/80 space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-100">
                          <PixelChipIcon className="w-4 h-4 text-[#A3FF12] shrink-0" />
                          <span className="font-bold text-white text-[10px] font-display">
                            {preferredVideoQuality === "hd1080" && "1080p (Full HD): Máxima qualidade visual de alta definição."}
                            {preferredVideoQuality === "hd720" && "720p (HD): Alta definição com menor consumo de dados."}
                            {preferredVideoQuality === "large" && "480p (SD): Reprodução suave, indicada para conexões intermediárias."}
                            {preferredVideoQuality === "medium" && "360p: Carregamento instantâneo para conexões 3G/4G oscilantes."}
                            {preferredVideoQuality === "auto" && "Automático: O YouTube ajusta a resolução de acordo com a banda da rede."}
                          </span>
                        </div>
                        <p className="text-[9px] text-emerald-200/70 leading-tight">
                          A assistente Raízes Digitais enviará os comandos de taxa e resolução inicial para que o reprodutor trave na qualidade selecionada desde o primeiro segundo.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card: Extensão Trava 1080p Only */}
                  <div className="bg-[#064E32]/60 pixel-panel p-4 flex flex-col justify-between gap-4 text-left">
                    <div>
                      <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2">
                        <span className="text-xs font-display font-bold text-[#39E75F] uppercase tracking-wide flex items-center gap-1.5">
                          <PixelShieldIcon className="w-4 h-4 text-[#A3FF12]" />
                          Extensão: Trava 1080p
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 font-bold font-display border uppercase tracking-wider flex items-center gap-1 ${
                          force1080pOnly
                            ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                            : "bg-[#064E32] text-emerald-200/65 border-[#168447]"
                        }`}>
                          <Lock className="w-2.5 h-2.5" />
                          {force1080pOnly ? "ATIVA" : "PAUSADA"}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/80 leading-relaxed mt-2 font-sans">
                        Módulo integrado que intercepta o player e injeta <code className="text-[#A3FF12] bg-[#022B1D] px-1 py-0.5 font-mono">fmt=22</code> e <code className="text-[#A3FF12] bg-[#022B1D] px-1 py-0.5 font-mono">vq=hd1080</code> para manter Full HD.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2.5 bg-[#022B1D]/80 border-2 border-[#168447]">
                        <div className="space-y-0.5 pr-2">
                          <div className="text-[11px] font-display font-bold text-emerald-100 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-[#39E75F]" />
                            Forçar Apenas 1080p (Full HD Lock)
                          </div>
                          <div className="text-[9px] font-sans text-emerald-200/70">
                            Bloqueia resoluções inferiores e repete o comando HD continuamente durante o vídeo
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !force1080pOnly;
                            setForce1080pOnly(next);
                            if (next) {
                              setPreferredVideoQuality("hd1080");
                              triggerQualityAutoPulse("hd1080");
                              setYtReloadKey(k => k + 1);
                            }
                          }}
                          className={`pixel-btn px-3 py-1.5 text-[10px] font-display font-bold cursor-pointer whitespace-nowrap leading-none border-2 shrink-0 ${
                            force1080pOnly
                              ? "bg-[#39E75F] text-[#022B1D] border-[#A3FF12]"
                              : "bg-[#064E32] text-emerald-200/80 border-[#168447] hover:text-white"
                          }`}
                        >
                          {force1080pOnly ? "ATIVADO" : "DESATIVADO"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreferredVideoQuality("hd1080");
                            triggerQualityAutoPulse("hd1080");
                          }}
                          className="pixel-btn px-3 py-2 bg-[#022B1D] border-2 border-[#168447] hover:border-[#A3FF12] hover:text-[#A3FF12] text-emerald-100 font-display text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <PixelChipIcon className="w-3.5 h-3.5 text-[#A3FF12]" />
                          <span>Pulsar 1080p</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const rawUrl = introUrl || DEFAULT_INTRO_URL;
                            const cleanId = getYouTubeVideoId(rawUrl) || getYouTubeVideoId(DEFAULT_INTRO_URL) || "";
                            const hdUrl = `https://www.youtube.com/watch?v=${cleanId}&vq=hd1080&fmt=22`;
                            navigator.clipboard?.writeText(hdUrl);
                            triggerQualityAutoPulse("hd1080");
                          }}
                          className="pixel-btn px-3 py-2 bg-[#022B1D] border-2 border-[#168447] hover:border-[#39E75F] text-emerald-100 font-display text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          title="Copia link direto formatado com flags 1080p e fmt=22"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#39E75F]" />
                          <span>Copiar URL 1080p</span>
                        </button>
                      </div>

                      <div className="p-2.5 bg-[#022B1D]/85 border-2 border-[#168447] text-[9px] font-mono text-emerald-100/80 space-y-1.5">
                        <div className="flex items-center justify-between text-emerald-100 font-bold border-b border-[#168447] pb-1">
                          <span className="flex items-center gap-1.5 text-[#A3FF12] font-display">
                            <PixelCheckIcon className="w-3.5 h-3.5 text-[#39E75F]" />
                            Parâmetros Ativos no Iframe:
                          </span>
                          <span className="text-[8px] text-emerald-200/70 font-mono">Loop 1.2s</span>
                        </div>
                        <p className="text-emerald-100/80 leading-tight">
                          • <span className="text-white">vq=hd1080</span> & <span className="text-white">hd=1</span>: Stream Full HD.<br />
                          • <span className="text-white">fmt=22</span>: Container MP4 HD.<br />
                          • <span className="text-white">setPlaybackQualityRange</span>: Impede fallback.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Diagnóstico & Habilitação do Microfone */}
                  <div className="bg-[#064E32]/45 pixel-panel-dark p-4 flex flex-col justify-between text-left gap-3">
                    <div className="flex items-center justify-between border-b-2 border-[#168447] pb-2">
                      <span className="text-xs font-display font-bold text-emerald-100 uppercase tracking-wide flex items-center gap-1.5">
                        <PixelMicIcon className="w-4 h-4 text-[#39E75F]" />
                        Microfone no Celular
                      </span>
                      <span className={`text-[9px] font-display px-2 py-0.5 font-bold border uppercase ${
                        micPermission === "granted"
                          ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F]"
                          : micPermission === "denied"
                          ? "bg-red-900/50 text-red-300 border-red-400"
                          : "bg-amber-900/40 text-amber-300 border-amber-400"
                      }`}>
                        {micPermission === "granted" ? "LIBERADO" : micPermission === "denied" ? "BLOQUEADO" : "PENDENTE"}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="p-2.5 bg-[#022B1D]/80 border-2 border-[#168447] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-display text-emerald-200/85">Permissão:</span>
                          <span className="text-[10px] font-display font-bold text-emerald-100">
                            {micPermission === "granted" 
                              ? "Acesso Permitido" 
                              : micPermission === "denied"
                              ? "Bloqueado pelo Navegador"
                              : "Não Solicitado"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await requestMicrophonePermission();
                            if (ok) {
                              setSpeechError("");
                            }
                          }}
                          className={`pixel-btn w-full py-2 px-3 font-display font-bold text-[10px] uppercase tracking-wide flex items-center justify-center gap-1.5 border-2 cursor-pointer ${
                            micPermission === "granted"
                              ? "bg-[#39E75F]/20 text-[#A3FF12] border-[#39E75F] hover:bg-[#39E75F] hover:text-[#022B1D]"
                              : "bg-[#39E75F] text-[#022B1D] border-[#A3FF12] hover:bg-[#A3FF12]"
                          }`}
                        >
                          <PixelCheckIcon className="w-3.5 h-3.5" />
                          <span>{micPermission === "granted" ? "Testar Microfone Novamente" : "Habilitar Microfone"}</span>
                        </button>
                      </div>

                      {(isListening || isRecordingMedia || audioLevel > 0) && (
                        <div className="p-2.5 bg-[#022B1D]/90 border-2 border-[#168447] space-y-1.5">
                          <div className="flex justify-between text-[10px] font-display text-emerald-200/85">
                            <span>Sinal do Microfone:</span>
                            <span className="text-[#A3FF12] font-bold">{audioLevel}%</span>
                          </div>
                          <div className="w-full bg-[#064E32] h-2.5 overflow-hidden border-2 border-[#168447]">
                            <div 
                              className="bg-[#39E75F] h-full transition-all duration-75"
                              style={{ width: `${audioLevel}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <span className="text-[10px] font-display font-bold text-emerald-200/85 block uppercase">
                          Motor de Reconhecimento:
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => setPreferredSpeechEngine("auto")}
                            className={`pixel-btn py-1.5 px-1 font-display text-[9px] font-bold uppercase cursor-pointer border-2 text-center ${
                              preferredSpeechEngine === "auto"
                                ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                : "bg-[#022B1D] text-emerald-200/75 border-[#168447] hover:text-white"
                            }`}
                          >
                            Auto
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreferredSpeechEngine("gemini")}
                            className={`pixel-btn py-1.5 px-1 font-display text-[9px] font-bold uppercase cursor-pointer border-2 text-center ${
                              preferredSpeechEngine === "gemini"
                                ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                : "bg-[#022B1D] text-emerald-200/75 border-[#168447] hover:text-white"
                            }`}
                          >
                            IA Gemini
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreferredSpeechEngine("native")}
                            className={`pixel-btn py-1.5 px-1 font-display text-[9px] font-bold uppercase cursor-pointer border-2 text-center ${
                              preferredSpeechEngine === "native"
                                ? "bg-[#39E75F]/25 text-[#A3FF12] border-[#39E75F]"
                                : "bg-[#022B1D] text-emerald-200/75 border-[#168447] hover:text-white"
                            }`}
                          >
                            Nativo Web
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowMicModal(true)}
                        className="w-full text-center text-[10px] font-display text-emerald-200/85 hover:text-[#A3FF12] underline cursor-pointer py-0.5"
                      >
                        O microfone não funciona? Ver instruções
                      </button>
                    </div>
                  </div>

                  {/* Card 5: Trepadeiras & Drones Pixel Art */}
                  <div className="bg-[#064E32]/40 pixel-panel-dark p-4 flex flex-col justify-between text-left gap-3">
                    <div className="flex items-center justify-between border-b-2 border-[#168447] pb-2">
                      <span className="text-xs font-display font-bold text-white uppercase tracking-wide flex items-center gap-1.5">
                        <PixelTreeIcon className="w-4 h-4 text-[#39E75F]" />
                        <span>Trepadeiras e Drones</span>
                      </span>
                      <span className="text-[10px] font-display text-[#00D9FF] font-bold uppercase">
                        Pixel Art
                      </span>
                    </div>

                    <p className="text-[11px] text-emerald-100/80 leading-normal font-sans">
                      Controle as plantas trepadeiras pixeladas na moldura e os drones autônomos de monitoramento ecológico.
                    </p>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between p-2.5 bg-[#022B1D]/80 border-2 border-[#168447]">
                        <div className="space-y-0.5 pr-2">
                          <span className="text-[11px] font-display font-bold text-emerald-100 flex items-center gap-1.5">
                            <PixelLeafIcon className="w-4 h-4" />
                            <span>Plantas Trepadeiras</span>
                          </span>
                          <span className="text-[9px] font-sans text-emerald-200/70 block">
                            Folhagens e sensores ambientais pixelados da floresta
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowVines(prev => !prev)}
                          className={`w-10 h-5 transition-colors relative cursor-pointer border-2 border-[#39E75F] shrink-0 ${
                            showVines ? "bg-[#39E75F]" : "bg-[#022B1D]"
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 block absolute top-0.5 transition-all ${
                              showVines ? "left-5 bg-[#022B1D]" : "left-0.5 bg-emerald-200/70"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-2.5 bg-[#022B1D]/80 border-2 border-[#168447]">
                        <div className="space-y-0.5 pr-2">
                          <span className="text-[11px] font-display font-bold text-emerald-100 flex items-center gap-1.5">
                            <PixelDroneIcon className="w-4 h-4" />
                            <span>Drones de Monitoramento</span>
                          </span>
                          <span className="text-[9px] font-sans text-emerald-200/70 block">
                            Drones pixelados RD-01, sonda RD-02 e sentinela RD-03
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDrones(prev => !prev)}
                          className={`w-10 h-5 transition-colors relative cursor-pointer border-2 border-[#00D9FF] shrink-0 ${
                            showDrones ? "bg-[#00D9FF]" : "bg-[#022B1D]"
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 block absolute top-0.5 transition-all ${
                              showDrones ? "left-5 bg-[#022B1D]" : "left-0.5 bg-emerald-200/70"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Side: Voice Triggers Grid (Col Span: 8) */}
                <div className="lg:col-span-8 space-y-4">
                  
                  {/* Mini control bar */}
                  <div className="flex flex-wrap items-center justify-between border-b-[3px] border-[#168447] pb-3 gap-2">
                    <span className="text-sm font-display font-bold text-[#A3FF12] uppercase tracking-wider flex items-center gap-2 whitespace-nowrap leading-none">
                      <PixelMicIcon className="w-4 h-4 text-[#00D9FF]" />
                      <span>Gatilhos Cadastrados ({questions.length})</span>
                    </span>

                    <button
                      type="button"
                      onClick={resetToCodeDefaults}
                      className="pixel-btn min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 bg-[#064E32] hover:bg-[#00D9FF] hover:text-[#022B1D] text-emerald-100 font-display text-xs font-bold uppercase cursor-pointer border-2 border-[#00D9FF] whitespace-nowrap leading-none"
                      title="Restaura os links gravados diretamente no código da ferramenta para qualquer dispositivo"
                    >
                      <Database className="w-3.5 h-3.5 text-[#A3FF12] shrink-0" />
                      <span className="whitespace-nowrap leading-none">Restaurar Links do Código</span>
                    </button>
                  </div>

                  {/* Stepped Pixel Trigger Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[560px] overflow-y-auto pr-1">
                    {questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="bg-[#064E32]/40 pixel-panel-dark hover:border-[#00D9FF] p-4 flex flex-col justify-between gap-3 text-left transition-colors"
                      >
                        <div className="flex justify-between items-center border-b-2 border-[#168447] pb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 bg-[#022B1D] border-2 border-[#00D9FF] flex items-center justify-center shrink-0">
                              {renderTriggerTopicIcon(q.phrase, "w-4 h-4")}
                            </span>
                            <span className="text-xs font-display font-bold text-white uppercase tracking-wide">
                              Canal #{idx + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {q.videoUrl && (
                              <span className="text-[10px] text-[#A3FF12] font-bold font-display uppercase">
                                Ativo
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeQuestion(q.id)}
                              className="text-emerald-200/70 hover:text-red-400 transition-colors p-1.5 border border-transparent hover:border-red-400 hover:bg-[#022B1D] cursor-pointer"
                              title="Excluir Gatilho"
                            >
                              <PixelTrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          
                          {/* Phrase input */}
                          <div className="space-y-1">
                            <label className="text-[10px] text-[#00D9FF] uppercase font-display font-bold block">
                              Frase Ativadora:
                            </label>
                            <input
                              type="text"
                              className="w-full bg-[#022B1D] border-2 border-[#168447] focus:border-[#00D9FF] px-3 py-2 text-xs text-white focus:outline-none font-bold font-sans"
                              value={q.phrase}
                              onChange={(e) => updateQuestionPhrase(q.id, e.target.value)}
                              placeholder="Ex: Me fale da tecnologia"
                            />
                          </div>

                          {/* URL Input (YouTube / Web) */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[10px] text-emerald-200/85 uppercase font-display font-bold">
                              <span>URL (YouTube / Link Web):</span>
                              {isYouTubeUrl(q.videoUrl) ? (
                                <span className="text-[10px] text-red-400 font-bold">
                                  YouTube
                                </span>
                              ) : q.videoUrl?.startsWith("http") ? (
                                <span className="text-[10px] text-[#A3FF12] font-bold">
                                  Link Web
                                </span>
                              ) : q.videoUrl ? (
                                <span className="text-[10px] text-[#00D9FF] font-bold">
                                  Local
                                </span>
                              ) : null}
                            </div>
                            <input
                              type="text"
                              className="w-full bg-[#022B1D] border-2 border-[#168447] focus:border-[#39E75F] px-3 py-2 text-[11px] text-zinc-100 placeholder-emerald-200/40 focus:outline-none font-mono"
                              value={q.videoUrl}
                              onChange={(e) => handleUrlChange(q.id, e.target.value)}
                              placeholder="https://www.youtube.com/watch?v=... ou .mp4"
                            />
                          </div>

                          {/* Video file upload option as fallback */}
                          <div className="flex items-center gap-1.5">
                            <label className="flex-1 border-2 border-dashed border-[#168447] hover:border-[#00D9FF] bg-[#022B1D] p-2 text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 min-h-[36px]">
                              <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileChange(q.id, file);
                                }}
                                className="hidden"
                              />
                              <PixelUploadIcon className="w-3.5 h-3.5 text-[#00D9FF] shrink-0" />
                              <span className="text-emerald-100/85 font-display text-[10px] truncate uppercase">
                                {q.videoName && !q.videoUrl?.startsWith("http") ? q.videoName : "Ou arquivo local (.mp4)"}
                              </span>
                            </label>
                          </div>

                          {/* Trigger test button */}
                          <button
                            type="button"
                            onClick={() => {
                              if (q.videoUrl) {
                                triggerVideoSlot(q.id);
                                setActiveTab("chat");
                              }
                            }}
                            disabled={!q.videoUrl}
                            className="pixel-btn w-full min-h-[38px] flex items-center justify-center gap-1.5 px-3 py-2 bg-[#064E32] hover:bg-[#39E75F] border-2 border-[#39E75F] text-emerald-100 hover:text-[#022B1D] disabled:opacity-35 disabled:pointer-events-none cursor-pointer font-bold font-display text-[10px] uppercase"
                          >
                            <PixelPlayIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>Testar Canal em Tela Cheia</span>
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Streamlined "Add" card trigger slot */}
                    <button
                      type="button"
                      onClick={addQuestion}
                      className="border-[3px] border-dashed border-[#00D9FF] hover:border-[#39E75F] bg-[#022B1D]/65 p-4 flex flex-col justify-center items-center gap-2.5 hover:bg-[#064E32]/45 transition-colors cursor-pointer text-emerald-200/85 hover:text-white min-h-[210px]"
                    >
                      <div className="w-12 h-12 border-2 border-dashed border-[#00D9FF] flex items-center justify-center text-[#A3FF12] bg-[#022B1D]">
                        <span className="text-2xl leading-none font-display font-bold">+</span>
                      </div>
                      <div className="text-center">
                        <span className="text-sm font-bold uppercase tracking-wider font-display block text-white">Novo Gatilho</span>
                        <span className="text-xs text-emerald-100/80 mt-1 max-w-[190px] block mx-auto leading-normal font-sans">
                          Associe um novo arquivo ou link de vídeo a um comando.
                        </span>
                      </div>
                    </button>
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* Pixel Art Footer (Apenas na aba de Ajustes para manter a tela inicial limpa) */}
      {activeTab === "settings" && !hidePanels && !isFullscreen && (
        <footer id="ecobot-footer" className="mt-auto py-4 border-t-[3px] border-[#39E75F] bg-[#022B1D]/95 relative z-10">
          <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center text-xs font-display text-emerald-100/85 gap-2">
            <span>RAÍZES DIGITAIS · NATUREZA, CULTURA &amp; TECNOLOGIA</span>
            <span className="text-[#00D9FF]">ASSISTENTE VIRTUAL TAYA · PIXEL ART</span>
          </div>
        </footer>
      )}

      {/* Floating Action Button to Restore Panels & Restart (Visible only when panels are hidden) */}
      {hidePanels && !isFullscreen && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[600px] max-w-full h-24 bg-transparent flex items-end pb-4 justify-center pointer-events-auto z-50 group select-none">
          <div className="opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => setHidePanels(false)}
              className="pixel-btn min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-[#022B1D] text-[#A3FF12] hover:bg-[#39E75F] hover:text-[#022B1D] font-display font-bold text-xs uppercase tracking-wider border-2 border-[#39E75F] cursor-pointer"
              title="Mostrar Painel, Configurações e todos os controles de volta"
            >
              <PixelEyeIcon className="w-4 h-4 animate-pulse" />
              <span>Retornar com o Painel</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHidePanels(false);
                triggerVideoSlot("intro");
              }}
              className="pixel-btn min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-[#022B1D] text-[#00D9FF] hover:bg-[#00D9FF] hover:text-[#022B1D] font-display font-bold text-xs uppercase tracking-wider border-2 border-[#00D9FF] cursor-pointer"
              title="Reiniciar toda a experimentação e voltar para a Intro 1"
            >
              <PixelResetIcon className="w-4 h-4" />
              <span>Reiniciar Experiência</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom-Right Stack: Pixel Run Button (above) + Mic Button (below) */}
      {activeTab === "chat" && !isFullscreen && !showPixelRun && hasStarted && experienceStage === "ready" && videoFinished && (
        <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 pointer-events-auto animate-fade-in">
          {/* Floating Pixel Run Gamepad Button */}
          <div className="flex items-center gap-2.5 group">
            <span className="pointer-events-none opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 bg-[#022B1D]/95 border-2 border-[#39E75F] px-2.5 py-1 text-[11px] font-display font-bold uppercase text-[#A3FF12] shadow-[0_0_12px_rgba(57,231,95,0.35)] whitespace-nowrap">
              Jogar Pixel Run
            </span>
            <button
              type="button"
              onClick={openPixelRun}
              className="pixel-btn w-14 h-14 flex items-center justify-center bg-[#022B1D] hover:bg-[#064E32] text-[#A3FF12] hover:text-white border-[3px] border-[#00D9FF] hover:border-[#39E75F] shadow-[0_0_16px_rgba(0,217,255,0.38)] hover:shadow-[0_0_24px_rgba(57,231,95,0.7)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
              title="Jogar Pixel Run"
              aria-label="Jogar Pixel Run"
            >
              <PixelGamepadIcon className="w-7 h-7 group-hover:scale-110 transition-transform duration-150" />
            </button>
          </div>

          {/* Floating Pixel Mic Button */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#022B1D]/95 border-2 border-[#00D9FF] px-3 py-1 text-[10px] font-display font-bold uppercase whitespace-nowrap">
              <span className={`w-2 h-2 ${isListening || isRecordingMedia ? "bg-[#00D9FF] animate-pixel-blink" : "bg-[#A3FF12]"}`} />
              <span className={isListening || isRecordingMedia ? "text-[#00D9FF]" : "text-emerald-100"}>
                {isListening || isRecordingMedia ? (isRecordingMedia ? `Gravando ${recordingDuration}s` : "Ouvindo...") : "Falar com Taya"}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleListening}
              className={`pixel-btn-primary w-14 h-14 flex items-center justify-center border-[3px] cursor-pointer ${
                isListening || isRecordingMedia
                  ? "bg-[#00D9FF] text-[#022B1D] border-white animate-pulse"
                  : "bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] border-[#022B1D]"
              }`}
              title={isListening || isRecordingMedia ? "Desativar escuta de voz" : "Ativar microfone para acionar comando de voz"}
              aria-label={isListening || isRecordingMedia ? "Desativar escuta de voz" : "Ativar microfone para acionar comando de voz"}
            >
              {isListening || isRecordingMedia ? <PixelMicOffIcon className="w-6 h-6" /> : <PixelMicIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      )}

      {/* Modal / Painel Único Compartilhado do Minigame Pixel Run (Mesma implementação para Card e Ícone Flutuante, preservando o estado) */}
      {showPixelRun && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Minigame Pixel Run"
          className="fixed inset-0 z-[80] w-screen h-[100dvh] bg-[#022B1D]/97 pixel-dither-bg cyber-grid overflow-y-auto p-3 sm:p-6 flex flex-col items-center animate-fade-in"
        >
          <div className="w-full max-w-6xl flex items-center justify-between gap-3 mb-3 pb-2.5 border-b-2 border-[#39E75F] shrink-0">
            <div className="flex items-center gap-2 text-xs font-display font-bold uppercase text-[#A3FF12]">
              <PixelGamepadIcon className="w-4 h-4 shrink-0" />
              <span>Minigame Pixel Run · Raízes Digitais</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPixelRun(false)}
              className="pixel-btn min-h-[38px] px-3.5 py-1.5 bg-[#064E32] hover:bg-[#39E75F] text-white hover:text-[#022B1D] border-2 border-[#39E75F] font-display text-xs font-bold uppercase cursor-pointer whitespace-nowrap"
            >
              {hasStarted ? "Fechar e Voltar para Taya" : "Fechar e Voltar"}
            </button>
          </div>
          <div className="w-full flex-1 flex items-center justify-center">
            <PixelRunModule onBack={() => setShowPixelRun(false)} />
          </div>
        </div>
      )}

      {/* Mobile Microphone Permission Guide Modal */}
      {showMicModal && (
        <div className="fixed inset-0 bg-[#022B1D]/90 z-[9999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#022B1D] pixel-panel-cyan w-full max-w-lg p-6 flex flex-col gap-4 text-zinc-100 text-left">
            <div className="flex items-center justify-between border-b-2 border-[#39E75F] pb-3">
              <div className="flex items-center gap-2.5">
                <PixelMicIcon className="w-5 h-5 text-[#00D9FF]" />
                <h3 className="font-display font-bold text-base uppercase tracking-wider text-white">
                  Como Habilitar o Microfone no Celular
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                className="pixel-btn min-w-[36px] min-h-[36px] flex items-center justify-center text-emerald-100 hover:text-white bg-[#064E32] border-2 border-[#168447] text-xs font-display font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <p className="text-emerald-50/90 leading-relaxed">
                Para responder por voz aos vídeos da Raízes Digitais no celular, o navegador precisa da sua autorização para captar áudio:
              </p>

              {/* Android Instructions */}
              <div className="p-3.5 bg-[#064E32]/65 border-2 border-[#39E75F] space-y-1.5">
                <span className="text-[#A3FF12] font-bold block uppercase text-xs font-display flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#00D9FF]" />
                  No Android (Google Chrome):
                </span>
                <ol className="list-decimal list-inside space-y-1 text-emerald-100/85 text-xs">
                  <li>Toque no ícone de <strong>configurações de site</strong> (à esquerda da URL).</li>
                  <li>Toque em <strong>Permissões</strong> &gt; <strong>Microfone</strong>.</li>
                  <li>Marque como <strong>Permitir</strong>.</li>
                </ol>
              </div>

              {/* iPhone / Safari Instructions */}
              <div className="p-3.5 bg-[#064E32]/65 border-2 border-[#39E75F] space-y-1.5">
                <span className="text-[#A3FF12] font-bold block uppercase text-xs font-display flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#00D9FF]" />
                  No iPhone / iPad (Safari):
                </span>
                <ol className="list-decimal list-inside space-y-1 text-emerald-100/85 text-xs">
                  <li>Toque no botão <strong>aA</strong> na barra de endereços do Safari.</li>
                  <li>Selecione <strong>Ajustes do Site</strong>.</li>
                  <li>Em <strong>Microfone</strong>, escolha <strong>Permitir</strong>.</li>
                </ol>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2.5 mt-2 border-t-2 border-[#168447] pt-3">
              <button
                type="button"
                onClick={() => setShowMicModal(false)}
                className="pixel-btn min-h-[40px] px-4 py-2 bg-[#064E32] hover:bg-[#168447] text-emerald-100 font-display text-xs font-bold uppercase border-2 border-[#168447] cursor-pointer"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await requestMicrophonePermission();
                  if (ok) {
                    setShowMicModal(false);
                    setSpeechError("");
                  }
                }}
                className="pixel-btn-primary min-h-[40px] px-4 py-2 bg-gradient-to-b from-[#A3FF12] to-[#39E75F] text-[#022B1D] font-display text-xs font-bold uppercase border-2 border-[#022B1D] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <PixelCheckIcon className="w-4 h-4" />
                <span>Autorizar e Testar Microfone Agora</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Dialog Modal */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-[#022B1D]/90 z-[9999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#022B1D] pixel-panel w-full max-w-md p-6 flex flex-col gap-4 text-zinc-100 text-left">
            <h3 className="font-display font-bold text-base uppercase tracking-wider text-[#A3FF12] border-b-2 border-[#39E75F] pb-2.5">
              {confirmModal.title}
            </h3>
            <p className="text-xs text-emerald-50/90 font-sans leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="pixel-btn min-h-[40px] px-4 py-2 bg-[#064E32] hover:bg-[#168447] text-emerald-100 font-display text-xs font-bold uppercase border-2 border-[#168447] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="pixel-btn min-h-[40px] px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-display text-xs font-bold uppercase border-2 border-red-300 cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
