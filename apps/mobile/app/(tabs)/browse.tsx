import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { designTokens } from '@campus/ui';

export default function MobileBrowseScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Browse Items</Text>
      <Text style={styles.body}>
        Connects to GET /api/v1/items with infinite scroll &amp; bottom-sheet filters.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: designTokens.colors.background, padding: 16 },
  title: { color: designTokens.colors.primary, fontWeight: '700', fontSize: 20 },
  body: { color: designTokens.colors.secondary, fontSize: 14, marginTop: 6 },
});
