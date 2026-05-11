import { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet, Text, View, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    GestureDetector,
} from 'react-native-gesture-handler';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    withRepeat,
    withSequence,
    interpolateColor,
} from 'react-native-reanimated';
import { useOceanAnimation } from './useOceanAnimation';
import { useHookController } from './useHookController';
import SmoothMonster from './SmoothMonster';
import OceanScene from '../components/OceanScene';
import HudMeters from '../components/HudMeters';
import Leaderboard from '../components/Leaderboard';
import {
    getPointsByRarity,
    getRandomRarity,
    MonsterRarity,
} from './utils/rarity';
import GameHeader from '../components/GameHeader';


export default function AbyssPrototype() {
    const { depthOffset, waveOffset } = useOceanAnimation();
    const { hookX, hookY, gesture } = useHookController();
    const fight = useSharedValue(0);
    const rarityOpacity = useSharedValue(0);
    const rarityScale = useSharedValue(0.6);
    const legendaryFlash = useSharedValue(0);
    const [isHooked, setIsHooked] = useState(false);
    const [tension, setTension] = useState(50);
    const [progress, setProgress] = useState(0);
    const [score, setScore] = useState(0);
    const [message, setMessage] = useState('Tap the monster to hook it');
    const [rarityText, setRarityText] = useState('');
    const [currentRarity, setCurrentRarity] = useState<MonsterRarity>('COMMON');
    const [monsters, setMonsters] = useState([
        { id: '1', x: 70, y: 170, rarity: 'COMMON' as const },
        { id: '2', x: 180, y: 250, rarity: 'RARE' as const },
        { id: '3', x: 270, y: 130, rarity: 'LEGENDARY' as const },
    ]);
    useEffect(() => {
        if (!isHooked) return;

        const interval = setInterval(() => {
            setTension((prev) => {
                const next = prev - 4;

                if (next <= 0) {
                    cancelAnimation(fight);
                    fight.value = 0;
                    setIsHooked(false);
                    setProgress(0);
                    setMessage('Escaped! Tension too low');
                    return 50;
                }

                return next;
            });
        }, 220);

        return () => clearInterval(interval);
    }, [isHooked]);

    const waveOneStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: waveOffset.value },
            { translateY: depthOffset.value * 0.08 },
        ],
    }));

    const waveTwoStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: -waveOffset.value },
            { translateY: depthOffset.value * 0.14 },
        ],
    }));

    const bubblesStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: depthOffset.value * 0.4 }],
    }));

    const hookStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: hookX.value - 45 + fight.value * (isHooked ? 28 : 0) },
            { translateY: hookY.value + fight.value * (isHooked ? 16 : 0) },
            { rotate: `${fight.value * (isHooked ? 8 : 0)}deg` },
        ],
    }));

    const tensionDangerStyle = useAnimatedStyle(() => {
        const isDanger = tension < 35 || tension > 75;

        return {
            transform: [
                {
                    scale: withTiming(isDanger ? 1.04 : 1, {
                        duration: 120,
                    }),
                },
            ],
            opacity: withTiming(isDanger ? 1 : 0.7, {
                duration: 120,
            }),
        };
    });

    const rarityStyle = useAnimatedStyle(() => ({
        opacity: rarityOpacity.value,
        transform: [
            {
                scale: rarityScale.value,
            },
        ],
    }));

    const legendaryFlashStyle = useAnimatedStyle(() => ({
        opacity: legendaryFlash.value,
    }))

    const lineStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: hookX.value }],
        height: hookY.value + 45,
    }));

    const handleMonsterPress = (monster: {
  id: string;
  x: number;
  y: number;
  rarity: MonsterRarity;
}) => {
  setIsHooked(true);
  setTension(50);
  setProgress(0);
  setCurrentRarity(monster.rarity);
  setRarityText(monster.rarity);
  setMessage('Monster hooked! Tap to reel');

  setMonsters((prev) => prev.filter((item) => item.id !== monster.id));

  fight.value = withRepeat(
    withSequence(
      withTiming(1, { duration: 140 }),
      withTiming(-1, { duration: 140 }),
      withTiming(0, { duration: 140 })
    ),
    -1
  );

  hookX.value = withTiming(monster.x + 38, { duration: 260 });
  hookY.value = withTiming(monster.y, { duration: 260 });

  rarityOpacity.value = withSequence(
    withTiming(1, { duration: 160 }),
    withTiming(1, { duration: 650 }),
    withTiming(0, { duration: 300 })
  );

  rarityScale.value = withSequence(
    withTiming(monster.rarity === 'LEGENDARY' ? 1.65 : 1.2, {
      duration: 180,
    }),
    withTiming(1, { duration: 650 }),
    withTiming(0.6, { duration: 300 })
  );

  if (monster.rarity === 'LEGENDARY') {
    legendaryFlash.value = withSequence(
      withTiming(0.8, { duration: 120 }),
      withTiming(0, { duration: 500 })
    );
  }
};

const handleOceanTouchEnd = () => {
  if (!isHooked) return;

  setTension((prev) => {
    const next = Math.min(prev + 12, 100);

    if (next >= 95) {
      cancelAnimation(fight);
      fight.value = 0;

      setIsHooked(false);
      setProgress(0);
      setMessage('Line snapped! Too much tension');

      return 50;
    }

    return next;
  });

  setProgress((prev) => {
    const bonus = tension >= 35 && tension <= 75 ? 14 : 6;
    const next = Math.min(prev + bonus, 100);

    if (next >= 100) {
      const points = getPointsByRarity(currentRarity);

      cancelAnimation(fight);
      fight.value = 0;

      setIsHooked(false);
      setScore((prevScore) => prevScore + points);
      setMessage(`Caught! +${points}`);

      return 0;
    }

    return next;
  });
};

    return (
        <SafeAreaView style={styles.safe}>
            <LinearGradient
                colors={['#134e4a', '#020617', '#000']}
                style={styles.container}
            >
                <ScrollView style={styles.content}>
                    <GameHeader score={score} message={message} />
                    <GestureDetector gesture={gesture}>
                        <GestureDetector gesture={gesture}>
                            <OceanScene
                                monsters={monsters}
                                isHooked={isHooked}
                                hookX={hookX}
                                hookY={hookY}
                                fight={fight}
                                depthOffset={depthOffset}
                                waveOffset={waveOffset}
                                rarityText={rarityText}
                                currentRarity={currentRarity}
                                rarityStyle={rarityStyle}
                                legendaryFlashStyle={legendaryFlashStyle}
                                onMonsterPress={handleMonsterPress}
                                onOceanTouchEnd={handleOceanTouchEnd}
                            />
                        </GestureDetector>

                    </GestureDetector >

                    <HudMeters progress={progress} tension={tension} />

                    <Text style={styles.instruction}>
                        Drag left/right inside the ocean box.
                    </Text>
                    <Leaderboard score={score} />
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    meterBox: {
        marginTop: 16,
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
    dangerGlow: {
        shadowColor: '#ef4444',
        shadowOpacity: 0.9,
        shadowRadius: 18,
    },

    tensionIndicator: {
        position: 'absolute',
        top: -4,
        width: 6,
        height: 26,
        borderRadius: 99,
        backgroundColor: '#fcd34d',
    },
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
        paddingBottom: 80,
    },

    oceanBox: {
        height: 420,
        borderRadius: 28,
        overflow: 'hidden',
        backgroundColor: '#020617',
        borderWidth: 1,
        borderColor: 'rgba(45,212,191,0.25)',
        position: 'relative',
    },
    waterGradient: {
        position: 'absolute',
        inset: 0,
    },
    waveOne: {
        position: 'absolute',
        top: 48,
        left: -80,
        width: '150%',
        height: 120,
        borderRadius: 90,
        backgroundColor: 'rgba(125,211,252,0.15)',
    },
    waveTwo: {
        position: 'absolute',
        top: 120,
        left: -60,
        width: '150%',
        height: 150,
        borderRadius: 100,
        backgroundColor: 'rgba(45,212,191,0.11)',
    },
    bubbles: {
        position: 'absolute',
        left: 42,
        bottom: -140,
        gap: 28,
    },
    bubble: {
        color: 'rgba(204,251,241,0.6)',
        fontSize: 22,
    },
    darkness: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.25)',
    },
    line: {
        position: 'absolute',
        top: 0,
        width: 2,
        backgroundColor: 'rgba(255,255,255,0.75)',
        zIndex: 10,
    },
    hookContainer: {
        position: 'absolute',
        zIndex: 20,
        width: 90,
        height: 90,
    },
    lightOuter: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(94,234,212,0.09)',
        borderWidth: 1,
        borderColor: 'rgba(94,234,212,0.32)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    lightInner: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: 'rgba(94,234,212,0.2)',
        borderWidth: 1,
        borderColor: 'rgba(94,234,212,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    hook: {
        fontSize: 30,
    },
    depth: {
        position: 'absolute',
        right: 18,
        top: 16,
        color: '#ccfbf1',
        fontSize: 18,
        fontWeight: '900',
        zIndex: 30,
    },
    instruction: {
        color: '#cbd5e1',
        textAlign: 'center',
        marginTop: 18,
    },
    rarityOverlay: {
        position: 'absolute',
        inset: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 80,
        backgroundColor: 'rgba(0,0,0,0.25)',
    },

    rarityText: {
        color: '#34d399',
        fontSize: 42,
        fontWeight: '900',
        letterSpacing: 5,
        textShadowColor: '#34d399',
        textShadowRadius: 18,
    },
    commonText: {
        color: '#67e8f9',
        textShadowColor: '#67e8f9',
    },

    rareText: {
        color: '#34d399',
        textShadowColor: '#34d399',
    },

    legendaryText: {
        color: '#f0abfc',
        fontSize: 48,
        textShadowColor: '#d946ef',
    },
    legendaryFlash: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(217,70,239,0.45)',
        zIndex: 75,
    },
});