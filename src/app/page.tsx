"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sprout,
  CheckCircle2,
  Circle,
  Plus,
  Flame,
  Sun,
  CloudRain,
  X,
  Trash2,
  Droplets,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Store,
  Bot,
  Lock,
  Check,
  Volume2,
  VolumeX,
  Share2,
  Download,
  Award,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Habit {
  id: string;
  title: string;
  plantName: string;
  streak: number;
  completedToday: boolean;
}

interface PlantCatalogItem {
  name: string;
  cost: number;
  rarity: "Starter" | "Rare" | "Epic" | "Legendary";
  bloomEmoji: string;
  description: string;
}

const PLANT_CATALOG: PlantCatalogItem[] = [
  {
    name: "Cyber Bonsai",
    cost: 0,
    rarity: "Starter",
    bloomEmoji: "🌳",
    description: "Steady growth for daily focus",
  },
  {
    name: "Glowing Fern",
    cost: 0,
    rarity: "Starter",
    bloomEmoji: "🌿",
    description: "Thrives on consistent reading",
  },
  {
    name: "Sun Cactus",
    cost: 20,
    rarity: "Rare",
    bloomEmoji: "🌵",
    description: "Resilient desert survivor",
  },
  {
    name: "Sakura Tree",
    cost: 40,
    rarity: "Epic",
    bloomEmoji: "🌸",
    description: "Blooms pink petals on high streaks",
  },
  {
    name: "Neon Mushroom",
    cost: 60,
    rarity: "Epic",
    bloomEmoji: "🍄",
    description: "Bioluminescent night-garden fungi",
  },
  {
    name: "Golden Lotus",
    cost: 100,
    rarity: "Legendary",
    bloomEmoji: "🪷",
    description: "Ultimate symbol of 100% discipline",
  },
];

const DEFAULT_HABITS: Habit[] = [
  {
    id: "1",
    title: "1 Hour Coding",
    plantName: "Cyber Bonsai",
    streak: 4,
    completedToday: false,
  },
  {
    id: "2",
    title: "Read 10 Pages",
    plantName: "Glowing Fern",
    streak: 1,
    completedToday: true,
  },
];

export default function GardenDashboard() {
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [waterDrops, setWaterDrops] = useState<number>(30);
  const [unlockedPlants, setUnlockedPlants] = useState<string[]>([
    "Cyber Bonsai",
    "Glowing Fern",
  ]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Modals State
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Form States
  const [newTitle, setNewTitle] = useState("");
  const [selectedPlant, setSelectedPlant] = useState("Cyber Bonsai");

  // Focus Timer States
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeHabitTitle, setActiveHabitTitle] =
    useState<string>("Deep Focus Session");

  // Ambient Nature Sound State (Web Audio API - No external MP3 needed)
  const [soundMode, setSoundMode] = useState<"off" | "rain" | "breeze">("off");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodeRef = useRef<AudioNode | null>(null);

  // 1. LocalStorage से डेटा लोड करना
  // 1. LocalStorage से डेटा लोड करना और टैब का नाम बदलना
  useEffect(() => {
    document.title = "FloraStreak — Gamified Habit Tracker";
    const savedHabits = localStorage.getItem("florastreak_habits");
    const savedDrops = localStorage.getItem("florastreak_drops");
    const savedUnlocked = localStorage.getItem("florastreak_unlocked");

    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedDrops) setWaterDrops(Number(savedDrops));
    if (savedUnlocked) setUnlockedPlants(JSON.parse(savedUnlocked));
    setIsLoaded(true);
  }, []);

  // 2. LocalStorage में सेव करना
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("florastreak_habits", JSON.stringify(habits));
      localStorage.setItem("florastreak_drops", waterDrops.toString());
      localStorage.setItem(
        "florastreak_unlocked",
        JSON.stringify(unlockedPlants),
      );
    }
  }, [habits, waterDrops, unlockedPlants, isLoaded]);

  // 3. Focus Timer लॉजिक
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setWaterDrops((d) => d + 15);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // 4. Ambient Nature Sound Generator (Rain / Zen Breeze)
  useEffect(() => {
    // पुराना साउंड बंद करें
    if (soundNodeRef.current) {
      try {
        soundNodeRef.current.disconnect();
      } catch {}
      soundNodeRef.current = null;
    }

    if (soundMode === "off") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    // सॉफ्ट नेचर नॉइज़ बफर बनाएं
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 0.35; // सॉफ्ट वॉल्यूम
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = soundMode === "rain" ? 750 : 320; // बारिश के लिए थोड़ा तेज़, हवा के लिए गहरा

    const gainNode = ctx.createGain();
    gainNode.gain.value = soundMode === "rain" ? 0.18 : 0.25;

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoise.start(0);

    soundNodeRef.current = gainNode;

    return () => {
      try {
        whiteNoise.stop();
        gainNode.disconnect();
      } catch {}
    };
  }, [soundMode]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(remSecs).padStart(2, "0")}`;
  };

  const handleUnlockPlant = (plant: PlantCatalogItem) => {
    if (unlockedPlants.includes(plant.name)) return;
    if (waterDrops < plant.cost) return;

    setWaterDrops((d) => d - plant.cost);
    setUnlockedPlants((prev) => [...prev, plant.name]);
    setSelectedPlant(plant.name);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newHabit: Habit = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      plantName: selectedPlant,
      streak: 0,
      completedToday: false,
    };

    setHabits((prev) => [...prev, newHabit]);
    setNewTitle("");
    setIsHabitModalOpen(false);
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const becomingComplete = !h.completedToday;
        setWaterDrops((d) => (becomingComplete ? d + 10 : Math.max(0, d - 10)));
        return {
          ...h,
          completedToday: becomingComplete,
          streak: becomingComplete ? h.streak + 1 : Math.max(0, h.streak - 1),
        };
      }),
    );
  };

  const deleteHabit = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const getPlantStage = (streak: number, plantName: string) => {
    const catalogItem = PLANT_CATALOG.find((p) => p.name === plantName);
    const bloomIcon = catalogItem ? catalogItem.bloomEmoji : "🌸";

    if (streak === 0) return { emoji: "🌰", label: "Seed (बीज)", progress: 15 };
    if (streak <= 3)
      return { emoji: "🌱", label: "Sprout (अंकुर)", progress: 45 };
    if (streak <= 7)
      return { emoji: "🌿", label: "Sapling (पौधा)", progress: 75 };
    return { emoji: bloomIcon, label: "Full Bloom (पेड़)", progress: 100 };
  };

  const generateCoachInsights = () => {
    if (habits.length === 0) {
      return {
        status: "Empty Soil 🌱",
        summary:
          "तुम्हारे बगीचे में अभी कोई बीज नहीं लगा है। आज ही एक छोटी आदत (जैसे 15 मिनट कोडिंग) से शुरुआत करो!",
        topHabit: "None yet",
        tip: "छोटे लक्ष्य रखो ताकि तुम्हारी पहली 3-दिन की स्ट्रीक आसानी से पूरी हो सके।",
      };
    }

    const sortedByStreak = [...habits].sort((a, b) => b.streak - a.streak);
    const strongest = sortedByStreak[0];
    const weakest = sortedByStreak[sortedByStreak.length - 1];
    const pendingToday = habits.filter((h) => !h.completedToday);

    return {
      status:
        pendingToday.length === 0
          ? "Thriving Ecosystem ☀️"
          : "Growing Steadily 🌤️",
      summary:
        pendingToday.length === 0
          ? `शानदार! आज तुमने अपनी सभी ${habits.length} आदतें पूरी कर ली हैं। तुम्हारे बगीचे में धूप खिली है और पौधे तेज़ी से बढ़ रहे हैं।`
          : `तुमने आज ${habits.length - pendingToday.length}/${habits.length} आदतें पूरी की हैं। "${pendingToday[0].title}" को पूरा करते ही तुम्हारा ${pendingToday[0].plantName} और हरा-भरा हो जाएगा!`,
      topHabit: `${strongest.title} (${strongest.streak} दिन स्ट्रीक — ${strongest.plantName})`,
      tip:
        weakest.streak === 0
          ? `तुम्हारा "${weakest.plantName}" अभी बीज (Seed) स्टेज पर है। इसे अंकुरित करने के लिए आज 25m Focus Timer का उपयोग करो।`
          : `तुम्हारे पास ${waterDrops} Water Drops जमा हैं—Nursery Shop में जाकर नया दुर्लभ बीज अनलॉक करने का समय आ गया है!`,
    };
  };

  // HTML5 Canvas से Shareable Eco-Card PNG डाउनलोड करना
  const downloadGardenCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 450;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Dark Emerald Gradient Background
    const grad = ctx.createLinearGradient(0, 0, 800, 450);
    grad.addColorStop(0, "#020617");
    grad.addColorStop(1, "#064e3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 450);

    // Border
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 760, 410);

    // Title & Badge
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("🌱 FloraStreak Eco-Sanctuary", 50, 80);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px sans-serif";
    ctx.fillText("Verified Virtual Garden Progress Certificate", 50, 112);

    // Stats
    const maxStreak =
      habits.length > 0 ? Math.max(...habits.map((h) => h.streak)) : 0;
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`🔥 Best Streak: ${maxStreak} Days`, 50, 180);
    ctx.fillText(`🌿 Active Plants: ${habits.length} Species`, 50, 225);
    ctx.fillText(`💧 Water Reserve: ${waterDrops} Drops`, 50, 270);
    ctx.fillText(
      `☀️ Ecosystem: ${isSunny ? "Sunny & Thriving" : "Growing"}`,
      50,
      315,
    );

    // Plants Row
    ctx.font = "48px sans-serif";
    habits.slice(0, 6).forEach((h, idx) => {
      const stage = getPlantStage(h.streak, h.plantName);
      ctx.fillText(stage.emoji, 50 + idx * 80, 390);
    });

    const link = document.createElement("a");
    link.download = "FloraStreak-Garden-Card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const completedCount = habits.filter((h) => h.completedToday).length;
  const isSunny = completedCount === habits.length && habits.length > 0;
  const maxStreak =
    habits.length > 0 ? Math.max(...habits.map((h) => h.streak)) : 0;
  const coachReport = generateCoachInsights();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      {/* Top Navbar */}
      <header className="max-w-6xl mx-auto flex flex-wrap gap-3 justify-between items-center pb-8 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
            <Sprout className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">FloraStreak</h1>
            <p className="text-xs text-slate-400">
              Grow your habits, grow your world
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Ambient Nature Sound Toggle */}
          <button
            onClick={() =>
              setSoundMode((prev) =>
                prev === "off" ? "rain" : prev === "rain" ? "breeze" : "off",
              )
            }
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-sm font-medium transition cursor-pointer ${
              soundMode !== "off"
                ? "bg-teal-950/70 border-teal-500/50 text-teal-300"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
            title="Toggle Ambient Nature Sound"
          >
            {soundMode === "off" ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-teal-400 animate-pulse" />
            )}
            <span>
              {soundMode === "off"
                ? "Sound Off"
                : soundMode === "rain"
                  ? "Rain Audio"
                  : "Zen Breeze"}
            </span>
          </button>

          {/* Share Eco-Card Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-950/50 hover:bg-amber-900/50 border border-amber-500/40 text-sm text-amber-300 font-medium transition cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-amber-400" />
            <span>Eco-Card</span>
          </button>

          {/* AI Garden Coach Button */}
          <button
            onClick={() => setIsCoachOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/40 text-sm text-purple-300 font-medium transition cursor-pointer"
          >
            <Bot className="w-4 h-4 text-purple-400" />
            <span>AI Coach</span>
          </button>

          {/* Nursery Shop Button */}
          <button
            onClick={() => setIsShopOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-sm text-emerald-300 font-medium transition cursor-pointer"
          >
            <Store className="w-4 h-4 text-emerald-400" />
            <span>Nursery Shop</span>
          </button>

          {/* Water Drops Counter (+50 Drops on Click) */}
          <motion.button
            onClick={() => setWaterDrops((d) => d + 50)}
            title="Click to add +50 Drops"
            key={waterDrops}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-950/60 hover:bg-sky-900/60 border border-sky-500/30 text-sm text-sky-300 font-semibold cursor-pointer transition"
          >
            <Droplets className="w-4 h-4 text-sky-400 fill-sky-400" />
            <span>{waterDrops} Drops</span>
          </motion.button>

          {/* Dynamic Weather Badge */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-sm">
            {isSunny ? (
              <>
                <Sun
                  className="w-4 h-4 text-amber-400 animate-spin"
                  style={{ animationDuration: "10s" }}
                />
                <span className="text-amber-300 font-medium">
                  Sunny Ecosystem
                </span>
              </>
            ) : (
              <>
                <CloudRain className="w-4 h-4 text-sky-400" />
                <span className="text-sky-300 font-medium">
                  Misty Clouds ({completedCount}/{habits.length})
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
        {/* Left Side: Focus Timer + Daily Habits */}
        <section className="lg:col-span-5 space-y-6">
          {/* Focus Timer Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/40 border border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <Timer className="w-3.5 h-3.5" />
                <span>{activeHabitTitle}</span>
              </div>
              <div className="text-3xl font-mono font-bold tracking-wider text-slate-100">
                {formatTime(secondsLeft)}
              </div>
              <p className="text-[11px] text-slate-500">
                Complete session for +15 💧
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="p-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition cursor-pointer"
              >
                {isTimerRunning ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Habits Header */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Today&apos;s Habits</h2>
            <button
              onClick={() => setIsHabitModalOpen(true)}
              className="flex items-center gap-1.5 text-xs bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Habit
            </button>
          </div>

          {/* Habits List */}
          {habits.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm">
              No habits yet. Click &quot;+ New Habit&quot; to plant your first
              seed!
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {habits.map((habit) => (
                  <motion.div
                    key={habit.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => toggleHabit(habit.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between group ${
                      habit.completedToday
                        ? "bg-emerald-950/30 border-emerald-500/40"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {habit.completedToday ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-500 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`font-medium ${habit.completedToday ? "line-through text-slate-400" : ""}`}
                        >
                          {habit.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-slate-500">
                            Plant: {habit.plantName}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveHabitTitle(habit.title);
                              setSecondsLeft(25 * 60);
                              setIsTimerRunning(true);
                            }}
                            className="text-[11px] text-emerald-400 hover:underline cursor-pointer"
                          >
                            • Focus 25m
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-orange-400">
                        <Flame className="w-3.5 h-3.5 fill-orange-400" />
                        <span>{habit.streak}d</span>
                      </div>
                      <button
                        onClick={(e) => deleteHabit(e, habit.id)}
                        title="Delete Habit"
                        className="p-1.5 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Right Side: Virtual Garden Canvas */}
        <section className="lg:col-span-7 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between min-h-[460px] relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              Your Virtual Sanctuary
              {isSunny && (
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              )}
            </h2>
            <span className="text-xs text-slate-400">
              Unlocked Species: {unlockedPlants.length}/{PLANT_CATALOG.length}
            </span>
          </div>

          {/* Animated Garden Plots Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-auto py-8 z-10">
            <AnimatePresence>
              {habits.map((habit) => {
                const stage = getPlantStage(habit.streak, habit.plantName);
                return (
                  <motion.div
                    key={habit.id}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    whileHover={{ y: -5 }}
                    className={`aspect-square rounded-2xl border flex flex-col items-center justify-between p-4 text-center transition-colors ${
                      habit.completedToday
                        ? "bg-emerald-950/20 border-emerald-500/30 shadow-lg shadow-emerald-950/20"
                        : "bg-slate-950/70 border-slate-800/80"
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                      Streak: {habit.streak}d
                    </span>

                    <motion.span
                      key={stage.emoji}
                      initial={{ scale: 0.4, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 15,
                      }}
                      className="text-5xl my-1 select-none"
                    >
                      {stage.emoji}
                    </motion.span>

                    <div className="w-full space-y-1.5">
                      <p className="text-xs font-semibold text-slate-200 truncate">
                        {habit.plantName}
                      </p>
                      <p className="text-[11px] text-emerald-400">
                        {stage.label}
                      </p>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${stage.progress}%` }}
                          className="h-full bg-emerald-400 rounded-full"
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Floating Fireflies when Sunny */}
          {isSunny && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -30, 0],
                    x: [0, i % 2 === 0 ? 20 : -20, 0],
                    opacity: [0.2, 0.9, 0.2],
                  }}
                  transition={{
                    duration: 3 + i * 0.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    top: `${20 + i * 12}%`,
                    left: `${15 + i * 14}%`,
                  }}
                  className="absolute w-2 h-2 rounded-full bg-amber-300 blur-[1px]"
                />
              ))}
            </div>
          )}

          <div
            className={`absolute -bottom-24 -right-24 w-72 h-72 rounded-full blur-3xl transition-colors duration-700 ${
              isSunny ? "bg-amber-500/25" : "bg-emerald-500/10"
            }`}
          />
        </section>
      </div>

      {/* 1. Add New Habit Modal */}
      {isHabitModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Plant a New Habit</h3>
              <button
                onClick={() => setIsHabitModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHabit} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Habit Goal
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Practice React for 45 mins"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Choose Unlocked Seed ({unlockedPlants.length} available)
                </label>
                <select
                  value={selectedPlant}
                  onChange={(e) => setSelectedPlant(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                >
                  {unlockedPlants.map((plant) => (
                    <option key={plant} value={plant}>
                      {plant}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                Plant Seed in Garden 🌱
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* 2. Nursery Shop Modal */}
      {isShopOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Store className="w-5 h-5 text-emerald-400" /> Seed Nursery
                  Shop
                </h3>
                <p className="text-xs text-slate-400">
                  Spend your Water Drops to unlock rare botanical species
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-sky-950 text-sky-300 border border-sky-500/30">
                  💧 {waterDrops} Drops
                </span>
                <button
                  onClick={() => setIsShopOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PLANT_CATALOG.map((plant) => {
                const isUnlocked = unlockedPlants.includes(plant.name);
                const canAfford = waterDrops >= plant.cost;

                return (
                  <div
                    key={plant.name}
                    className={`p-4 rounded-2xl border flex items-center justify-between ${
                      isUnlocked
                        ? "bg-emerald-950/20 border-emerald-500/30"
                        : "bg-slate-950/80 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{plant.bloomEmoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm">
                            {plant.name}
                          </h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                            {plant.rarity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {plant.description}
                        </p>
                      </div>
                    </div>

                    {isUnlocked ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold px-3 py-1.5 rounded-xl bg-emerald-500/10">
                        <Check className="w-3.5 h-3.5" /> Owned
                      </span>
                    ) : (
                      <button
                        onClick={() => handleUnlockPlant(plant)}
                        disabled={!canAfford}
                        className={`flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer ${
                          canAfford
                            ? "bg-sky-500 hover:bg-sky-600 text-slate-950"
                            : "bg-slate-800 text-slate-500 cursor-not-allowed"
                        }`}
                      >
                        <Lock className="w-3 h-3" /> {plant.cost} 💧
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}

      {/* 3. AI Garden Coach Modal */}
      {isCoachOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-purple-500/30 rounded-3xl max-w-lg w-full p-6 space-y-5"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30">
                  <Bot className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">AI Garden Coach</h3>
                  <p className="text-xs text-purple-300">
                    {coachReport.status}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCoachOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                <p className="text-xs text-slate-400 uppercase tracking-wider">
                  Ecosystem Health
                </p>
                <p className="text-slate-200 leading-relaxed">
                  {coachReport.summary}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-1">
                <p className="text-xs text-emerald-400 uppercase tracking-wider">
                  Strongest Plant
                </p>
                <p className="text-slate-200 font-medium">
                  {coachReport.topHabit}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/20 space-y-1">
                <p className="text-xs text-purple-400 uppercase tracking-wider">
                  Coach Recommendation
                </p>
                <p className="text-slate-200 leading-relaxed">
                  {coachReport.tip}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* 4. Shareable Eco-Garden Certificate Modal */}
      {isShareOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-md w-full p-6 space-y-5"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> Garden
                Eco-Certificate
              </h3>
              <button
                onClick={() => setIsShareOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Certificate Preview Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 via-emerald-950/50 to-slate-950 border border-emerald-500/40 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                    FloraStreak
                  </p>
                  <h4 className="text-lg font-bold text-white mt-0.5">
                    Sanctuary Snapshot
                  </h4>
                </div>
                <span className="text-2xl">{isSunny ? "☀️" : "🌦️"}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <p className="text-lg font-bold text-orange-400">
                    {maxStreak}d
                  </p>
                  <p className="text-[10px] text-slate-400">Top Streak</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-emerald-400">
                    {habits.length}
                  </p>
                  <p className="text-[10px] text-slate-400">Plants</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-sky-400">{waterDrops}</p>
                  <p className="text-[10px] text-slate-400">Drops</p>
                </div>
              </div>

              <div className="flex justify-center gap-2 text-3xl py-2">
                {habits.length > 0 ? (
                  habits
                    .slice(0, 5)
                    .map((h) => (
                      <span key={h.id}>
                        {getPlantStage(h.streak, h.plantName).emoji}
                      </span>
                    ))
                ) : (
                  <span>🌱</span>
                )}
              </div>
            </div>

            <button
              onClick={downloadGardenCard}
              className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Eco-Card (PNG)
            </button>
          </motion.div>
        </div>
      )}
    </main>
  );
}
