import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { designTokens } from '@campus/ui';

export default function MobileProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Profile &amp; Settings</Text>
      <Text style={styles.body}>
        Secure token logout, push notification preferences, and light/dark theme.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: designTokens.colors.background, padding: 16 },
  title: { color: designTokens.colors.primary, fontWeight: '700', fontSize: 20 },
  body: { color: designTokens.colors.secondary, fontSize: 14, marginTop: 6 },
});
