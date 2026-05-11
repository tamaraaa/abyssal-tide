import { StyleSheet, Text, View, Image } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import SmoothMonster from '../game/SmoothMonster';
import { MonsterRarity } from '../game/utils/rarity';


const getMonsterImage = (rarity: MonsterRarity) => {
    if (rarity === 'LEGENDARY') {
        return require('../assets/monsters/legendary.png');
    }

    if (rarity === 'RARE') {
        return require('../assets/monsters/rare.png');
    }

    return require('../assets/monsters/common.png');
};

type Monster = {
    id: string;
    x: number;
    y: number;
    rarity: MonsterRarity;
};

type Props = {
    monsters: Monster[];
    isHooked: boolean;
    hookX: SharedValue<number>;
    hookY: SharedValue<number>;
    fight: SharedValue<number>;
    depthOffset: SharedValue<number>;
    waveOffset: SharedValue<number>;
    rarityText: string;
    currentRarity: MonsterRarity;
    rarityStyle: any;
    legendaryFlashStyle: any;
    onMonsterPress: (monster: Monster) => void;
    onOceanTouchEnd: () => void;
};

export default function OceanScene({
    monsters,
    isHooked,
    hookX,
    hookY,
    fight,
    depthOffset,
    waveOffset,
    rarityText,
    currentRarity,
    rarityStyle,
    legendaryFlashStyle,
    onMonsterPress,
    onOceanTouchEnd,
}: Props) {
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

    const lineStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: hookX.value }],
        height: hookY.value + 45,
    }));

    return (
        <Animated.View style={styles.oceanBox} onTouchEnd={onOceanTouchEnd}>
            <LinearGradient
                colors={['#0f766e', '#075985', '#020617', '#000']}
                style={styles.waterGradient}
            />

            <Animated.View style={[styles.waveOne, waveOneStyle]} />
            <Animated.View style={[styles.waveTwo, waveTwoStyle]} />

            <Animated.View style={[styles.bubbles, bubblesStyle]}>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
                <Text style={styles.bubble}>○</Text>
            </Animated.View>

            <View style={styles.darkness} />

            {!isHooked &&
                monsters.map((monster) => (
                    <SmoothMonster
                        key={monster.id}
                        x={monster.x}
                        y={monster.y}
                        rarity={monster.rarity}
                        onPress={() => onMonsterPress(monster)}
                    />
                ))}

            <Animated.View style={[styles.line, lineStyle]} />

            <Animated.View style={[styles.hookContainer, hookStyle]}>
                <View style={styles.lightOuter}>
                    <View style={styles.lightInner}>
                        {isHooked ? (
                            <Image
                                source={getMonsterImage(currentRarity)}
                                style={[
                                    styles.caughtMonster,
                                    currentRarity === 'LEGENDARY' &&
                                    styles.legendaryCaughtMonster,
                                ]}
                            />
                        ) : (
                            <Text style={styles.hook}>🪝</Text>
                        )}
                    </View>
                </View>
            </Animated.View>

            <Animated.View
                pointerEvents="none"
                style={[styles.legendaryFlash, legendaryFlashStyle]}
            />

            {rarityText ? (
                <Animated.View pointerEvents="none" style={[styles.rarityOverlay, rarityStyle]}>
                    <Text
                        style={[
                            styles.rarityText,
                            currentRarity === 'COMMON' && styles.commonText,
                            currentRarity === 'RARE' && styles.rareText,
                            currentRarity === 'LEGENDARY' && styles.legendaryText,
                        ]}
                    >
                        {rarityText}
                    </Text>
                </Animated.View>
            ) : null}

            <Text style={styles.depth}>∞ m</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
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
    caughtMonster: {
        width: 62,
        height: 62,
        resizeMode: 'contain',
    },

    legendaryCaughtMonster: {
        width: 92,
        height: 92,
    },
});