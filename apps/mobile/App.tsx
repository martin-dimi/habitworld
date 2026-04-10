import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { HabitGrid } from './src/components/HabitGrid';
import { api } from './src/lib/api';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HabitsScreen />
      <StatusBar style="light" />
    </QueryClientProvider>
  );
}

function HabitsScreen() {
  const { data, isPending, error } = useQuery({
    queryKey: ['habits'],
    queryFn: api.listHabits,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>HabitWorld</Text>
      {isPending && <Text style={styles.muted}>Loading...</Text>}
      {error && <Text style={styles.error}>Failed to load habits</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(h) => h.id}
        renderItem={({ item }) => <HabitGrid habit={item} />}
        ListEmptyComponent={
          !isPending ? <Text style={styles.muted}>No habits yet</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  heading: { color: '#fafafa', fontSize: 28, fontWeight: '700', marginBottom: 20 },
  muted: { color: '#71717a', fontSize: 14 },
  error: { color: '#ef4444', fontSize: 14 },
});
