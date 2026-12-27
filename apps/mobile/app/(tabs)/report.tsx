import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { designTokens } from '@campus/ui';

export default function MobileReportScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Report Lost or Found</Text>
      <Text style={styles.body}>
        Uses expo-image-picker for camera/gallery capture and POST /api/v1/items.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: designTokens.colors.background, padding: 16 },
  title: { color: designTokens.colors.primary, fontWeight: '700', fontSize: 20 },
  body: { color: designTokens.colors.secondary, fontSize: 14, marginTop: 6 },
});
