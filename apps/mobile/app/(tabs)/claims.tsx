import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { designTokens } from '@campus/ui';

export default function MobileClaimsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Claims</Text>
      <Text style={styles.body}>
        Tracks verification timelines and Release 3 single-use QR handover tokens.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: designTokens.colors.background, padding: 16 },
  title: { color: designTokens.colors.primary, fontWeight: '700', fontSize: 20 },
  body: { color: designTokens.colors.secondary, fontSize: 14, marginTop: 6 },
});
