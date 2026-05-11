import { View, Text, StyleSheet } from 'react-native';

export default function Stat({ label, value }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  label: {
    color: '#5eead4',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  value: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 6,
  },
});
