import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MAX_AUTO_SYNCS, fetchAutoHours, saveAutoHours, useLoad } from '@/lib/data';
import { RADIUS, TEXT, useTheme } from '@/lib/theme';
import { ErrorBox, Loading } from '@/components/ui';
import { Card, Divider } from '@/components/surface';
import { PressScale, Reveal, Toggle } from '@/components/motion';
import { TopBar, Title } from '@/components/page';
import { showAlert } from '@/lib/dialog';
import { goBack } from '@/lib/nav';

const DAILY_LIMIT = 4; // accès bancaires par jour (DSP2), automatiques + manuels
const DEFAULT_HOURS = [6, 12, 19];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

/** Réglages de synchro : automatique ou non, et à quelles heures (heure de Paris). */
export default function Settings() {
  const t = useTheme();
  const saved = useLoad(fetchAutoHours, []);
  // Brouillon local : null tant que rien n'est modifié (on affiche alors la valeur enregistrée).
  const [draft, setDraft] = useState<number[] | null>(null);
  const [lastDraft, setLastDraft] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);

  const current = draft ?? saved.data;
  if (!current) {
    return (
      <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
        <TopBar backLabel="Comptes" />
        {saved.error ? <ErrorBox message={saved.error} onRetry={saved.reload} /> : <Loading />}
      </SafeAreaView>
    );
  }
  const hours: number[] = current;

  // Heures à remettre quand on réactive la synchro automatique.
  const lastHours = lastDraft ?? (saved.data?.length ? saved.data : DEFAULT_HOURS);
  const setHours = setDraft;
  const setLastHours = setLastDraft;

  const auto = hours.length > 0;
  const sorted = [...hours].sort((a, b) => a - b);
  const changed = sorted.join(',') !== [...(saved.data ?? [])].sort((a, b) => a - b).join(',');
  const manual = DAILY_LIMIT - hours.length;

  function toggleAuto(on: boolean) {
    if (on) setHours(lastHours.length ? lastHours : DEFAULT_HOURS);
    else {
      setLastHours(hours!);
      setHours([]);
    }
  }

  function toggleHour(h: number) {
    if (hours!.includes(h)) {
      const next = hours!.filter((x) => x !== h);
      setHours(next);
      if (next.length) setLastHours(next);
    } else if (hours!.length < MAX_AUTO_SYNCS) {
      const next = [...hours!, h];
      setHours(next);
      setLastHours(next);
    }
  }

  async function save() {
    setBusy(true);
    try {
      await saveAutoHours(hours);
      goBack('/');
    } catch (e) {
      showAlert('Réglages', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Reveal>
          <TopBar backLabel="Comptes" />
          <Title sub="Réglages" style={{ paddingHorizontal: 20, marginTop: 16 }}>Synchronisation</Title>
        </Reveal>

        <Reveal delay={70} style={{ marginTop: 20, paddingHorizontal: 20 }}>
          <Card>
            <View style={s.row}>
              <View style={s.grow}>
                <Text style={[TEXT.title, { color: t.text }]}>Synchro automatique</Text>
                <Text style={[TEXT.small, { color: t.muted, marginTop: 3 }]}>
                  {auto ? 'Les banques sont interrogées aux heures choisies.' : 'Les données ne bougent que quand tu synchronises.'}
                </Text>
              </View>
              <Toggle value={auto} onChange={toggleAuto} label="Synchro automatique" />
            </View>

            {auto && (
              <>
                <Divider style={{ marginVertical: 14 }} />
                <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 }}>
                  <Text style={[TEXT.label, { color: t.faint }]}>Heures · heure de Paris</Text>
                  <View style={s.grow} />
                  <Text style={[TEXT.micro, { color: hours.length >= MAX_AUTO_SYNCS ? t.accent : t.muted }]}>
                    {hours.length}/{MAX_AUTO_SYNCS}
                  </Text>
                </View>
                <View style={s.grid}>
                  {HOURS.map((h) => {
                    const on = hours.includes(h);
                    const full = !on && hours.length >= MAX_AUTO_SYNCS;
                    return (
                      <PressScale key={h} onPress={() => toggleHour(h)} disabled={full} scale={0.94}>
                        <View style={[s.hour, {
                          backgroundColor: on ? t.accentSoft : t.surfaceAlt,
                          borderColor: on ? t.accentBorder : t.border,
                          opacity: full ? 0.32 : 1,
                        }]}>
                          <Text style={[TEXT.amountSmall, {
                            color: on ? t.accent : t.muted,
                            fontSize: 13,
                          }]}>
                            {String(h).padStart(2, '0')} h
                          </Text>
                        </View>
                      </PressScale>
                    );
                  })}
                </View>
              </>
            )}
          </Card>
        </Reveal>

        <Reveal delay={130} style={{ marginTop: 14, paddingHorizontal: 20 }}>
          <Card padded>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={[TEXT.amount, { color: t.text, fontSize: 22 }]}>{hours.length}</Text>
              <Text style={[TEXT.small, { color: t.muted, flex: 1 }]}>synchro{hours.length > 1 ? 's' : ''} automatique{hours.length > 1 ? 's' : ''} · {manual} manuelle{manual > 1 ? 's' : ''}</Text>
            </View>
            <Text style={[TEXT.small, { color: t.muted, marginTop: 8, lineHeight: 19 }]}>
              Les banques limitent l&apos;accès à tes comptes à {DAILY_LIMIT} fois par jour. Les synchros automatiques en
              font partie : chaque heure retirée ici te donne une synchro manuelle de plus.
            </Text>
            {auto && sorted.length > 0 && (
              <Text style={[TEXT.micro, { color: t.accent, marginTop: 10 }]}>
                Prévu : {sorted.map((h) => `${h} h`).join('  ·  ')}
              </Text>
            )}
          </Card>
        </Reveal>

        <Reveal delay={190} style={{ paddingHorizontal: 20, marginTop: 18 }}>
          <PressScale onPress={save} disabled={!changed || busy}>
            <View style={[s.button, changed
              ? { backgroundColor: t.scheme === 'dark' ? t.accent : t.text }
              : { borderWidth: 1, borderColor: t.border, backgroundColor: 'transparent' }]}>
              {busy
                ? <ActivityIndicator color={t.scheme === 'dark' ? '#20180C' : '#FFFFFF'} />
                : (
                  <Text style={[TEXT.bodyMedium, {
                    color: changed ? (t.scheme === 'dark' ? '#20180C' : '#FFFFFF') : t.muted,
                    fontSize: 16,
                  }]}>
                    Enregistrer
                  </Text>
                )}
            </View>
          </PressScale>
          <Text style={[TEXT.micro, { color: t.faint, textAlign: 'center', marginTop: 10 }]}>
            {changed ? 'Modifications non enregistrées' : 'Tout est à jour'}
          </Text>
        </Reveal>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  grow: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, paddingBottom: 16 },
  hour: {
    width: 52, alignItems: 'center', paddingVertical: 9,
    borderRadius: RADIUS.sm, borderWidth: StyleSheet.hairlineWidth,
  },
  button: { height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
});
