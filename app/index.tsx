import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/shared/theme/tokens';

const milestones = [
  'Cuentas e ingresos y gastos',
  'Espacios privados y familiares',
  'Planificación y proyecciones',
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <View style={styles.mark}><Text style={styles.markText}>C</Text></View>
          <Text style={styles.brandName}>ContApp</Text>
        </View>
        <View style={styles.hero}>
          <Text style={styles.kicker}>FINANZAS PERSONALES Y FAMILIARES</Text>
          <Text accessibilityRole="header" style={styles.title}>Tu dinero, en perspectiva.</Text>
          <Text style={styles.subtitle}>Organiza el presente y planifica el futuro, con un espacio para ti y otro para compartir.</Text>
          <View style={styles.tag}><Text style={styles.tagText}>Proyecto iniciado · v0.1.0</Text></View>
        </View>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Próximos módulos</Text>
        <View style={styles.card}>
          {milestones.map((label, index) => (
            <View key={label} style={[styles.item, index > 0 && styles.divider]}>
              <View style={styles.dot} />
              <Text style={styles.itemText}>{label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.notice}>Esta versión inicial no registra ni sincroniza datos financieros. Las funciones se habilitarán después de implementar las reglas de seguridad e integridad.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 24, flexGrow: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 40, height: 40, borderRadius: 13, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  markText: { color: colors.surface, fontSize: 24, fontWeight: '800' },
  brandName: { color: colors.primaryDark, fontSize: 23, fontWeight: '700' },
  hero: { backgroundColor: colors.primaryDark, borderRadius: 24, padding: 26, gap: 18 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.3, color: '#B7E2D2' },
  title: { fontSize: 38, fontWeight: '800', color: colors.surface, lineHeight: 43 },
  subtitle: { color: '#DCEBE5', fontSize: 16, lineHeight: 24 },
  tag: { alignSelf: 'flex-start', borderRadius: 9, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: colors.accent },
  tagText: { fontSize: 13, fontWeight: '600', color: colors.primaryDark },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 18, paddingHorizontal: 18 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 19 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
  itemText: { color: colors.text, fontSize: 15, flex: 1 },
  notice: { color: colors.muted, fontSize: 13, lineHeight: 19 },
});
