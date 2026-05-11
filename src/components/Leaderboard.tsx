import { StyleSheet, Text, View } from 'react-native';
import { leaderboard } from '../constants/data';

type Props = {
  score: number;
};

export default function Leaderboard({ score }: Props) {
  return (
    <>
      <Text style={styles.section}>Leaderboard</Text>

      <View style={styles.playerYou}>
        <Text style={styles.playerText}>You</Text>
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
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 14,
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