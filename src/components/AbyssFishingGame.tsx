import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Vibration,
  Dimensions,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import GameHeader from '../components/GameHeader';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { catches as initialCatches, leaderboard } from '../constants/data';

type Phase = 'idle' | 'casting' | 'reeling' | 'result';

type Fish = {
  name: string;
  rarity: 'Common' | 'Rare' | 'Legendary';
  emoji: string;
  color: string;
  points: number;
  difficulty: number;
};

type Monster = {
  id: string;
  x: number;
  y: number;
  fish: Fish;
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const OCEAN_HEIGHT = 460;
const GAME_WIDTH = SCREEN_WIDTH - 60;

const HOOK_START_Y = 44;
const HOOK_ACTIVE_Y = 210;

const CATCH_ZONE_TOP = 80;
const CATCH_ZONE_BOTTOM = 320;
const MONSTER_SIZE = 76;

const randomFishPool: Fish[] = [
  {
    name: 'Void Salmon',
    rarity: 'Common',
    emoji: '🐟',
    color: '#22d3ee',
    points: 120,
    difficulty: 1,
  },
  {
    name: 'Whispering Eel',
    rarity: 'Common',
    emoji: '🐍',
    color: '#22d3ee',
    points: 140,
    difficulty: 1,
  },
  {
    name: 'Deep One Spawn',
    rarity: 'Rare',
    emoji: '🐙',
    color: '#34d399',
    points: 450,
    difficulty: 2,
  },
  {
    name: 'Eye of Y’ha-nthlei',
    rarity: 'Legendary',
    emoji: '👁️',
    color: '#d946ef',
    points: 1500,
    difficulty: 3,
  },
];

const chooseFishByDepth = (depth: number): Fish => {
  const roll = Math.random();

  if (depth > 650 && roll > 0.58) return randomFishPool[3];
  if (depth > 350 && roll > 0.45) return randomFishPool[2];

  return randomFishPool[Math.floor(Math.random() * 2)];
};

const createMonsters = (depth: number): Monster[] =>
  Array.from({ length: depth > 500 ? 5 : 4 }, (_, index) => ({
    id: `${Date.now()}-${index}-${Math.random()}`,
    x: 35 + Math.random() * (GAME_WIDTH - 120),
    y: 105 + Math.random() * 190,
    fish: chooseFishByDepth(depth),
  }));

export default function AbyssFishingGame() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('Press Start Run');
  const [scoreMessage, setScoreMessage] = useState('');

  const [sanity, setSanity] = useState(84);
  const [depth, setDepth] = useState(0);
  const [score, setScore] = useState(4220);
  const [runScore, setRunScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [rank, setRank] = useState(12);

  const [tension, setTension] = useState(50);
  const [progress, setProgress] = useState(0);

  const [currentFish, setCurrentFish] = useState<Fish>(randomFishPool[0]);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [revealText, setRevealText] = useState('');
  const [catches, setCatches] = useState<any[]>(initialCatches);

  const phaseRef = useRef<Phase>('idle');
  const depthRef = useRef(0);
  const comboRef = useRef(0);
  const scoreRef = useRef(score);
  const currentFishRef = useRef(currentFish);

  const depthTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tensionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hookX = useSharedValue(GAME_WIDTH / 2);
  const hookY = useSharedValue(HOOK_START_Y);
  const waterY = useSharedValue(0);
  const waveX = useSharedValue(0);
  const fightX = useSharedValue(0);
  const fightY = useSharedValue(0);
  const revealOpacity = useSharedValue(0);
  const revealScale = useSharedValue(0.6);

  const playerRankText = useMemo(() => `#${rank}`, [rank]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    currentFishRef.current = currentFish;
  }, [currentFish]);

  const stopTimers = () => {
    if (depthTimerRef.current) clearInterval(depthTimerRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    if (tensionTimerRef.current) clearInterval(tensionTimerRef.current);

    depthTimerRef.current = null;
    spawnTimerRef.current = null;
    tensionTimerRef.current = null;

    Vibration.cancel();
  };

  const stopFightOnly = () => {
    if (tensionTimerRef.current) clearInterval(tensionTimerRef.current);

    tensionTimerRef.current = null;

    cancelAnimation(fightX);
    cancelAnimation(fightY);

    fightX.value = 0;
    fightY.value = 0;

    Vibration.cancel();
  };

  const startWaterAnimation = () => {
    waveX.value = withRepeat(
      withTiming(-90, {
        duration: 2800,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  };

  const startFightAnimation = () => {
    fightX.value = withRepeat(
      withSequence(
        withTiming(-16, { duration: 110 }),
        withTiming(16, { duration: 110 }),
        withTiming(0, { duration: 110 })
      ),
      -1
    );

    fightY.value = withRepeat(
      withSequence(
        withTiming(8, { duration: 140 }),
        withTiming(-8, { duration: 140 }),
        withTiming(0, { duration: 140 })
      ),
      -1
    );
  };

  const showReveal = (fish: Fish) => {
    setRevealText(fish.rarity);

    revealOpacity.value = 0;
    revealScale.value = 0.6;

    revealOpacity.value = withSequence(
      withTiming(1, { duration: 160 }),
      withTiming(1, { duration: fish.rarity === 'Legendary' ? 850 : 520 }),
      withTiming(0, { duration: 300 })
    );

    revealScale.value = withSequence(
      withTiming(fish.rarity === 'Legendary' ? 1.45 : 1, {
        duration: 180,
      }),
      withTiming(fish.rarity === 'Legendary' ? 1.35 : 1, {
        duration: fish.rarity === 'Legendary' ? 850 : 520,
      }),
      withTiming(0.6, { duration: 300 })
    );

    setTimeout(() => {
      setRevealText('');
    }, fish.rarity === 'Legendary' ? 1350 : 1000);
  };

  const spawnMonsters = () => {
    if (phaseRef.current !== 'casting') return;

    setMonsters(createMonsters(depthRef.current || 250));
  };

  const startRun = () => {
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'result') return;

    stopTimers();
    stopFightOnly();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    phaseRef.current = 'casting';
    depthRef.current = 0;

    setPhase('casting');
    setMessage('Tap a visible shadow to hook it.');
    setScoreMessage('');
    setRunScore(0);
    setCombo(0);
    setDepth(0);
    setProgress(0);
    setTension(50);
    setRevealText('');

    setMonsters(createMonsters(250));

    hookX.value = withTiming(GAME_WIDTH / 2, { duration: 250 });
    hookY.value = withTiming(HOOK_ACTIVE_Y, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });

    waterY.value = withTiming(-650, {
      duration: 32000,
      easing: Easing.linear,
    });

    depthTimerRef.current = setInterval(() => {
      depthRef.current += 8;
      setDepth(depthRef.current);

      setMonsters((prev) =>
        prev.map((monster) => ({
          ...monster,
          x: Math.max(
            12,
            Math.min(
              GAME_WIDTH - 80,
              monster.x +
                (Math.random() > 0.5 ? 1 : -1) *
                  (monster.fish.rarity === 'Legendary' ? 2.2 : 1.1)
            )
          ),
          y: Math.min(
            OCEAN_HEIGHT - 70,
            monster.y + (monster.fish.rarity === 'Legendary' ? 0.55 : 0.32)
          ),
        }))
      );

      if (depthRef.current >= 900) {
        endRun('Run ended. The abyss swallowed the signal.');
      }
    }, 120);

    spawnTimerRef.current = setInterval(spawnMonsters, 1800);
  };

  const endRun = (text: string) => {
    stopTimers();
    stopFightOnly();

    phaseRef.current = 'result';

    setPhase('result');
    setMessage(text);
    setScoreMessage(`Run score: +${runScore}`);

    setTimeout(resetRun, 1800);
  };

  const resetRun = () => {
    stopTimers();
    stopFightOnly();

    phaseRef.current = 'idle';
    depthRef.current = 0;

    setPhase('idle');
    setMessage('Press Start Run');
    setScoreMessage('');
    setRunScore(0);
    setCombo(0);
    setDepth(0);
    setProgress(0);
    setTension(50);
    setMonsters([]);
    setRevealText('');

    hookX.value = withTiming(GAME_WIDTH / 2, { duration: 260 });
    hookY.value = withTiming(HOOK_START_Y, { duration: 260 });
    waterY.value = withTiming(0, { duration: 260 });
  };

  const tapLostMonster = () => {
    const penalty = 120;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    Vibration.vibrate(100);

    setRunScore((prev) => Math.max(prev - penalty, 0));
    setScoreMessage(`-${penalty} Lost shadow`);
    setSanity((prev) => Math.max(prev - 5, 0));
    setCombo(0);
    setMessage('Too deep. Lost points and sanity.');
  };

  const tapMonster = (monster: Monster) => {
    if (phaseRef.current !== 'casting') return;

    if (monster.y > CATCH_ZONE_BOTTOM) {
      tapLostMonster();
      return;
    }

    stopFightOnly();

    setCurrentFish(monster.fish);
    currentFishRef.current = monster.fish;

    setMonsters([]);

    hookX.value = withTiming(monster.x + MONSTER_SIZE / 2, { duration: 220 });
    hookY.value = withTiming(monster.y, { duration: 220 });

    if (monster.fish.rarity === 'Legendary') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (monster.fish.rarity === 'Rare') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    showReveal(monster.fish);

    setTimeout(() => {
      startReeling(monster.fish);
    }, monster.fish.rarity === 'Legendary' ? 1000 : 700);
  };

  const startReeling = (fish: Fish) => {
    phaseRef.current = 'reeling';

    setPhase('reeling');
    setMessage(`${fish.emoji} ${fish.name} is on the hook! Tap the hooked monster.`);
    setTension(50);
    setProgress(0);

    startFightAnimation();

    tensionTimerRef.current = setInterval(() => {
      setTension((prev) => {
        const next = prev - (4 + fish.difficulty);

        if (next < 35 || next > 75) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          Vibration.vibrate(80);
        }

        if (next <= 25 || next >= 90) {
          detachMonster('The creature broke free.');
          return 50;
        }

        return next;
      });

      setSanity((prev) => Math.max(prev - fish.difficulty, 0));
    }, 500);
  };

  const detachMonster = (reason: string) => {
    stopFightOnly();

    const penalty = 180 + currentFishRef.current.difficulty * 60;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    Vibration.vibrate(120);

    phaseRef.current = 'casting';

    setPhase('casting');
    setProgress(0);
    setTension(50);
    setCombo(0);
    setRunScore((prev) => Math.max(prev - penalty, 0));
    setScoreMessage(`-${penalty} Detached`);
    setSanity((prev) => Math.max(prev - 8, 0));
    setMessage(reason);

    hookY.value = withTiming(HOOK_ACTIVE_Y, { duration: 350 });

    setTimeout(spawnMonsters, 500);
  };

  const reelTap = () => {
    if (phaseRef.current !== 'reeling') return;

    setTension((prev) => {
      const next = Math.min(prev + 11, 100);

      if (next < 35 || next > 75) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Vibration.vibrate(80);
      }

      if (next >= 90) {
        detachMonster('Too much tension.');
        return 50;
      }

      return next;
    });

    setProgress((prev) => {
      const bonus = tension >= 35 && tension <= 75 ? 15 : 7;
      const next = Math.min(prev + bonus, 100);

      if (next >= 100) completeCatch();

      return next;
    });
  };

  const completeCatch = () => {
    stopFightOnly();

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const nextCombo = comboRef.current + 1;
    const earnedPoints = Math.round(
      currentFishRef.current.points * (1 + nextCombo * 0.2)
    );

    phaseRef.current = 'casting';

    setPhase('casting');
    setMessage(
      `${currentFishRef.current.rarity} catch: ${currentFishRef.current.name}`
    );
    setScoreMessage(`+${earnedPoints} Combo x${nextCombo}`);
    setCombo(nextCombo);
    setRunScore((prev) => prev + earnedPoints);
    setScore((prev) => prev + earnedPoints);
    setCatches((prev) => [currentFishRef.current, ...prev].slice(0, 6));
    setProgress(0);
    setTension(50);

    hookY.value = withTiming(HOOK_ACTIVE_Y, { duration: 350 });

    setRank((prev) => {
      const nextScore = scoreRef.current + earnedPoints;

      if (nextScore > 9000) return 5;
      if (nextScore > 6000) return 8;

      return prev;
    });

    setTimeout(spawnMonsters, 700);
  };

  const hookStyle = useAnimatedStyle(() => ({
    left: hookX.value - 45,
    top: hookY.value,
    transform: [
      { translateX: phaseRef.current === 'reeling' ? fightX.value : 0 },
      { translateY: phaseRef.current === 'reeling' ? fightY.value : 0 },
    ],
  }));

  const lineStyle = useAnimatedStyle(() => ({
    left: hookX.value,
    height: hookY.value + 45,
  }));

  const waveOneStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: waveX.value },
      { translateY: waterY.value * 0.14 },
    ],
  }));

  const waveTwoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -waveX.value },
      { translateY: waterY.value * 0.25 },
    ],
  }));

  const deepLayerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: waterY.value * 0.46 }],
  }));

  const bubblesStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: waterY.value * 0.9 }],
  }));

  const revealStyle = useAnimatedStyle(() => ({
    opacity: revealOpacity.value,
    transform: [{ scale: revealScale.value }],
  }));

  useEffect(() => {
    startWaterAnimation();

    return () => {
      stopTimers();
      cancelAnimation(waveX);
      cancelAnimation(waterY);
      cancelAnimation(hookY);
      cancelAnimation(hookX);
    };
  }, []);

  const isReeling = phase === 'reeling';

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={['#134e4a', '#020617', '#000']}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>ABYSSAL TIDE</Text>

          <Text style={styles.subtitle}>
            Tap shadows. Keep tension green.
          </Text>

          <View style={styles.card}>
            <Text style={styles.lastCatch}>{message}</Text>

            {scoreMessage ? (
              <Text
                style={[
                  styles.scoreMessage,
                  scoreMessage.startsWith('-') && styles.scorePenalty,
                ]}
              >
                {scoreMessage}
              </Text>
            ) : null}

            <View style={styles.runStats}>
              <Text style={styles.runStat}>Run +{runScore}</Text>
              <Text style={styles.runStat}>Combo x{combo}</Text>
            </View>

            <View style={styles.oceanBox}>
              <LinearGradient
                colors={['#0f766e', '#075985', '#020617', '#000']}
                style={styles.waterGradient}
              />

              <Animated.View style={[styles.waveLayerOne, waveOneStyle]} />
              <Animated.View style={[styles.waveLayerTwo, waveTwoStyle]} />
              <Animated.View style={[styles.deepLayerOne, deepLayerStyle]} />

              <Animated.View style={[styles.bubbles, bubblesStyle]}>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
              </Animated.View>

              <View style={styles.darkness} />

              <View style={styles.catchZone}>
                <Text style={styles.catchZoneText}>CATCH ZONE</Text>
              </View>

              <View style={styles.deadZone}>
                <Text style={styles.deadZoneText}>DEAD ZONE</Text>
              </View>

              {monsters.map((monster) => {
                const isLost = monster.y > CATCH_ZONE_BOTTOM;

                return (
                  <Pressable
                    key={monster.id}
                    onPress={() => tapMonster(monster)}
                    style={[
                      styles.monsterShadow,
                      {
                        left: monster.x,
                        top: monster.y,
                        opacity: isLost ? 0.28 : 1,
                        borderColor: isLost
                          ? 'rgba(100,116,139,0.35)'
                          : 'rgba(217,70,239,0.28)',
                      },
                    ]}
                  >
                    <Text style={styles.monsterEye}>◉</Text>
                  </Pressable>
                );
              })}

              <Animated.View style={[styles.line, lineStyle]} />

              <Animated.View style={[styles.hookContainer, hookStyle]}>
                <Pressable
                  onPress={isReeling ? reelTap : undefined}
                  style={[
                    styles.lightOuter,
                    isReeling && styles.fightLightOuter,
                  ]}
                >
                  <View
                    style={[
                      styles.lightInner,
                      isReeling && styles.fightLightInner,
                    ]}
                  >
                    <Text style={styles.hook}>
                      {isReeling ? currentFish.emoji : '🪝'}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>

              {revealText ? (
                <Animated.View
                  pointerEvents="none"
                  style={[styles.revealOverlay, revealStyle]}
                >
                  <Text
                    style={[
                      styles.revealText,
                      revealText === 'Rare' && styles.rareText,
                      revealText === 'Legendary' && styles.legendaryText,
                    ]}
                  >
                    {revealText}
                  </Text>
                </Animated.View>
              ) : null}

              <Text style={styles.depthText}>{depth}m</Text>
            </View>

            <Pressable
              onPress={startRun}
              style={[
                styles.startButton,
                phase !== 'idle' && phase !== 'result' && styles.startButtonDisabled,
              ]}
            >
              <Text style={styles.startButtonText}>
                {phase === 'idle' || phase === 'result' ? 'Start Run' : 'Run Active'}
              </Text>
            </Pressable>

            <View style={styles.meterBox}>
              <Text style={styles.meterLabel}>Catch Progress</Text>
              <View style={styles.meterTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>
            </View>

            <View style={styles.meterBox}>
              <Text style={styles.meterLabel}>Line Tension</Text>
              <View style={styles.tensionTrack}>
                <View style={styles.greenZone} />
                <View
                  style={[
                    styles.tensionIndicator,
                    { left: `${tension}%` },
                  ]}
                />
              </View>
            </View>

            <Text style={styles.instruction}>
              {phase === 'casting'
                ? 'Tap a visible shadow'
                : phase === 'reeling'
                  ? 'Tap the hooked monster'
                  : 'Press Start Run'}
            </Text>

            <View style={styles.stats}>
              <MiniStat label="Sanity" value={`${sanity}%`} />
              <MiniStat label="Rank" value={playerRankText} />
              <MiniStat label="Depth" value={`${depth}m`} />
            </View>
          </View>

          <Text style={styles.section}>Recent Catches</Text>

          {catches.map((fish, index) => (
            <View key={`${fish.name}-${index}`} style={styles.catchCard}>
              <View
                style={[styles.glow, { backgroundColor: fish.color }]}
              />
              <View>
                <Text style={styles.catchName}>{fish.name}</Text>
                <Text style={styles.catchRarity}>{fish.rarity}</Text>
              </View>
              <Text style={styles.emoji}>{fish.emoji}</Text>
            </View>
          ))}

          <Text style={styles.section}>Leaderboard</Text>

          <View style={styles.playerYou}>
            <Text style={styles.playerText}>#{rank} You</Text>
            <Text style={styles.playerScore}>{score}</Text>
          </View>

          {leaderboard.map((player) => (
            <View key={player.rank} style={styles.player}>
              <Text style={styles.playerText}>
                #{player.rank} {player.name}
              </Text>
              <Text style={styles.playerScore}>{player.score}</Text>
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniStatLabel}>{label}</Text>
      <Text style={styles.miniStatValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#020617',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingTop: 54,
    paddingBottom: 120,
  },
  title: {
    color: '#ccfbf1',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 22,
  },
  card: {
    backgroundColor: 'rgba(2,6,23,0.82)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(45,212,191,0.2)',
    padding: 14,
  },
  lastCatch: {
    color: '#5eead4',
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
  },
  scoreMessage: {
    color: '#5eead4',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
  },
  scorePenalty: {
    color: '#f87171',
  },
  runStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  runStat: {
    color: '#fcd34d',
    fontWeight: '900',
  },
  oceanBox: {
    height: OCEAN_HEIGHT,
    borderRadius: 28,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(45,212,191,0.18)',
    overflow: 'hidden',
    marginBottom: 14,
    position: 'relative',
  },
  waterGradient: {
    position: 'absolute',
    inset: 0,
  },
  waveLayerOne: {
    position: 'absolute',
    top: 35,
    left: 0,
    width: '140%',
    height: 110,
    borderRadius: 80,
    backgroundColor: 'rgba(125,211,252,0.14)',
  },
  waveLayerTwo: {
    position: 'absolute',
    top: 95,
    left: 0,
    width: '150%',
    height: 130,
    borderRadius: 90,
    backgroundColor: 'rgba(45,212,191,0.1)',
  },
  deepLayerOne: {
    position: 'absolute',
    left: -40,
    right: -40,
    top: 170,
    height: 520,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 260,
  },
  bubbles: {
    position: 'absolute',
    left: 36,
    bottom: 0,
    gap: 22,
  },
  bubble: {
    color: 'rgba(204,251,241,0.55)',
    fontSize: 20,
  },
  darkness: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.24)',
  },
  catchZone: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: CATCH_ZONE_TOP,
    height: CATCH_ZONE_BOTTOM - CATCH_ZONE_TOP,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.18)',
    backgroundColor: 'rgba(94,234,212,0.04)',
  },
  catchZoneText: {
    color: 'rgba(204,251,241,0.35)',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '900',
    margin: 10,
  },
  deadZone: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: CATCH_ZONE_BOTTOM + 15,
    bottom: 0,
    backgroundColor: 'rgba(127,29,29,0.22)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(248,113,113,0.25)',
    alignItems: 'center',
    paddingTop: 10,
  },
  deadZoneText: {
    color: 'rgba(252,165,165,0.55)',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '900',
  },
  monsterShadow: {
    position: 'absolute',
    width: MONSTER_SIZE,
    height: MONSTER_SIZE,
    borderRadius: MONSTER_SIZE / 2,
    backgroundColor: 'rgba(217,70,239,0.35)',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  monsterEye: {
    fontSize: 34,
    color: '#f0abfc',
    textShadowColor: '#f0abfc',
    textShadowRadius: 14,
  },
  line: {
    position: 'absolute',
    top: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.75)',
    zIndex: 20,
  },
  hookContainer: {
    position: 'absolute',
    zIndex: 25,
    alignItems: 'center',
  },
  lightOuter: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(94,234,212,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fightLightOuter: {
    backgroundColor: 'rgba(217,70,239,0.12)',
    borderColor: 'rgba(217,70,239,0.55)',
  },
  lightInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(94,234,212,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fightLightInner: {
    backgroundColor: 'rgba(217,70,239,0.22)',
    borderColor: 'rgba(217,70,239,0.75)',
  },
  hook: {
    fontSize: 28,
  },
  revealOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 70,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  revealText: {
    color: '#e0f2fe',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 5,
    textTransform: 'uppercase',
  },
  rareText: {
    color: '#34d399',
    textShadowColor: '#34d399',
    textShadowRadius: 14,
  },
  legendaryText: {
    color: '#f0abfc',
    fontSize: 48,
    textShadowColor: '#d946ef',
    textShadowRadius: 24,
  },
  depthText: {
    position: 'absolute',
    top: 16,
    right: 18,
    color: '#ccfbf1',
    fontSize: 20,
    fontWeight: '900',
    zIndex: 80,
  },
  startButton: {
    backgroundColor: 'rgba(45,212,191,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(45,212,191,0.35)',
    paddingVertical: 14,
    borderRadius: 18,
    marginBottom: 18,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    color: '#5eead4',
    textAlign: 'center',
    fontWeight: '900',
    fontSize: 16,
  },
  instruction: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginBottom: 18,
    fontSize: 13,
  },
  meterBox: {
    marginBottom: 16,
  },
  meterLabel: {
    color: '#cbd5e1',
    marginBottom: 8,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  meterTrack: {
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#5eead4',
    borderRadius: 99,
  },
  tensionTrack: {
    height: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 99,
    position: 'relative',
  },
  greenZone: {
    position: 'absolute',
    left: '35%',
    width: '40%',
    height: '100%',
    backgroundColor: 'rgba(74,222,128,0.35)',
  },
  tensionIndicator: {
    position: 'absolute',
    top: -4,
    width: 6,
    height: 26,
    borderRadius: 99,
    backgroundColor: '#fcd34d',
  },
  stats: {
    flexDirection: 'row',
    marginTop: 4,
  },
  miniStat: {
    flex: 1,
    alignItems: 'center',
  },
  miniStatLabel: {
    color: '#5eead4',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    fontWeight: '900',
  },
  miniStatValue: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 4,
  },
  section: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 30,
    marginBottom: 16,
  },
  catchCard: {
    backgroundColor: 'rgba(2,6,23,0.8)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  catchName: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  catchRarity: {
    color: '#5eead4',
    marginTop: 4,
  },
  emoji: {
    fontSize: 26,
  },
  player: {
    backgroundColor: 'rgba(251,191,36,0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  playerYou: {
    backgroundColor: 'rgba(45,212,191,0.16)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  playerText: {
    color: 'white',
    fontWeight: 'bold',
  },
  playerScore: {
    color: '#fcd34d',
    fontWeight: 'bold',
  },
});