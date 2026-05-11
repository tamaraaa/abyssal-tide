import { StyleSheet, Text, View } from 'react-native';

type Props = {
  score: number;
  message: string;
};

export default function GameHeader({ score, message }: Props) {
  return (
    <View>
      <Text style={styles.title}>ABYSSAL TIDE</Text>
      <Text style={styles.subtitle}>Tap shadows. Keep tension green.</Text>
      <Text style={styles.score}>Score: {score}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: '#ccfbf1',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  score: {
    color: '#fcd34d',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 6,
  },
  message: {
    color: '#5eead4',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 14,
  },
});