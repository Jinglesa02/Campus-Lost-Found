import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { designTokens } from '@campus/ui';

export default function MobileHomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Campus Lost &amp; Found</Text>
        <Text style={styles.title}>Lost Something? Let&apos;s Help You Find It.</Text>
        <Text style={styles.body}>
          Report items with your camera, discover smart matches, and verify ownership securely.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: designTokens.colors.background, padding: 16 },
  card: {
    backgroundColor: designTokens.colors.surface,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: designTokens.colors.border,
  },
  eyebrow: { color: designTokens.colors.accent, fontWeight: '600', fontSize: 12 },
  title: { color: designTokens.colors.primary, fontWeight: '700', fontSize: 22, marginTop: 6 },
  body: { color: designTokens.colors.secondary, fontSize: 14, lineHeight: 20, marginTop: 8 },
});
