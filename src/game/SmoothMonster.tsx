import { Pressable, StyleSheet, Text } from 'react-native';
import { useEffect } from 'react';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { Image } from 'react-native';

type MonsterRarity = 'COMMON' | 'RARE' | 'LEGENDARY';

type Props = {
    x: number;
    y: number;
    rarity: MonsterRarity;
    onPress: () => void;
};

const getMonsterImage = (rarity: MonsterRarity) => {
    if (rarity === 'LEGENDARY') {
        return require('../assets/monsters/legendary.png');
    }

    if (rarity === 'RARE') {
        return require('../assets/monsters/rare.png');
    }

    return require('../assets/monsters/common.png');
};

export default function SmoothMonster({ x, y, rarity, onPress }: Props) {
    const float = useSharedValue(0);
    const swimX = useSharedValue(x);

    useEffect(() => {
        const isLegendary = rarity === 'LEGENDARY';

        float.value = withRepeat(
            withSequence(
                withTiming(1, { duration: isLegendary ? 220 : 850 }),
                withTiming(-1, { duration: isLegendary ? 220 : 850 }),
                withTiming(0, { duration: isLegendary ? 220 : 850 })
            ),
            -1
        );

        swimX.value = withTiming(isLegendary ? -120 : x + 24, {
            duration: isLegendary ? 3600 : 2200,
        });

        return () => {
            cancelAnimation(float);
            cancelAnimation(swimX);
        };
    }, [rarity, x]);

    const monsterStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: swimX.value + float.value * (rarity === 'LEGENDARY' ? 26 : 8) },
            { translateY: y + float.value * (rarity === 'LEGENDARY' ? 18 : 5) },
            { rotate: `${float.value * (rarity === 'LEGENDARY' ? 14 : 3)}deg` },
            { scale: rarity === 'LEGENDARY' ? 1.16 : 1 },
        ],
    }));

    return (
        <Animated.View
            style={[
                styles.monster,
                monsterStyle,
                rarity === 'COMMON' && styles.common,
                rarity === 'RARE' && styles.rare,
                rarity === 'LEGENDARY' && styles.legendary,
            ]}
        >
            <Pressable onPress={onPress} style={styles.pressable}>
                <Image
                    source={getMonsterImage(rarity)}
                    style={[
                        styles.monsterImage,
                        rarity === 'LEGENDARY' && styles.legendaryImage,
                    ]}
                />
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    monster: {
        position: 'absolute',
        width: 76,
        height: 76,
        borderRadius: 38,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
    },
    common: {
        backgroundColor: 'rgba(34,211,238,0.25)',
        borderColor: 'rgba(103,232,249,0.55)',
    },
    rare: {
        backgroundColor: 'rgba(52,211,153,0.28)',
        borderColor: 'rgba(52,211,153,0.65)',
    },
    legendary: {
        backgroundColor: 'rgba(217,70,239,0.38)',
        borderColor: 'rgba(217,70,239,0.9)',
    },
    pressable: {
        width: 76,
        height: 76,
        alignItems: 'center',
        justifyContent: 'center',
    },
    eye: {
        fontSize: 34,
        color: '#f0abfc',
        textShadowColor: '#f0abfc',
        textShadowRadius: 14,
    },
    monsterImage: {
        width: 72,
        height: 72,
        resizeMode: 'contain',
    },

    legendaryImage: {
        width: 96,
        height: 96,
    },
});