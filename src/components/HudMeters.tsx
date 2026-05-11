import { StyleSheet, Text, View } from 'react-native';

type Props = {
  progress: number;
  tension: number;
};

export default function HudMeters({ progress, tension }: Props) {
  return (
    <>
      <View style={styles.meterBox}>
        <Text style={styles.meterLabel}>Catch Progress</Text>
        <View style={styles.meterTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <View style={styles.meterBox}>
        <Text style={styles.meterLabel}>Line Tension</Text>
        <View style={styles.tensionTrack}>
          <View style={styles.greenZone} />
          <View style={[styles.tensionIndicator, { left: `${tension}%` }]} />
        </View>
      </View>
    </>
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
  tensionIndicator: {
    position: 'absolute',
    top: -4,
    width: 6,
    height: 26,
    borderRadius: 99,
    backgroundColor: '#fcd34d',
  },
});