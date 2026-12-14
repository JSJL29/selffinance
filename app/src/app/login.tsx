import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { FONT, GOLD, TEXT } from '@/lib/theme';
import { GradientSurface, InkBackdrop } from '@/components/surface';
import { PressScale, Reveal } from '@/components/motion';

/** Écran d'entrée : la marque d'abord, puis deux champs. Toujours sur encre, quel que soit le thème. */
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  async function signIn() {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect.' : error.message);
    setBusy(false);
  }

  const ready = !!email && !!password;
  const field = [s.input, { borderColor: 'rgba(248,245,239,0.14)', backgroundColor: 'rgba(248,245,239,0.05)' }];

  return (
    <InkBackdrop>
      <SafeAreaView style={s.flex}>
        <KeyboardAvoidingView style={[s.flex, s.center]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.form}>
            <Reveal>
              <View style={s.markRow}>
                <GradientSurface colors={GOLD} radius={18} style={s.mark}>
                  <Text style={s.markText}>SF</Text>
                </GradientSurface>
              </View>
            </Reveal>

            <Reveal delay={80}>
              <Text style={[TEXT.h1, { color: '#F8F5EF', fontSize: 38, lineHeight: 42 }]}>SelfFinance</Text>
              <Text style={[TEXT.body, { color: 'rgba(248,245,239,0.62)', marginTop: 6, fontSize: 16 }]}>
                Tout ton argent, en un regard.
              </Text>
            </Reveal>

            <Reveal delay={160} style={{ marginTop: 34, gap: 12 }}>
              <View>
                <Text style={[TEXT.label, { color: 'rgba(248,245,239,0.5)', marginBottom: 6 }]}>E-mail</Text>
                <TextInput
                  style={[...field, TEXT.body]}
                  placeholder="prenom@exemple.fr" placeholderTextColor="rgba(248,245,239,0.34)"
                  autoCapitalize="none" autoComplete="email" keyboardType="email-address"
                  value={email} onChangeText={setEmail} accessibilityLabel="E-mail"
                  selectionColor="#E3C089"
                />
              </View>
              <View>
                <Text style={[TEXT.label, { color: 'rgba(248,245,239,0.5)', marginBottom: 6 }]}>Mot de passe</Text>
                <View>
                  <TextInput
                    style={[...field, TEXT.body, { paddingRight: 46 }]}
                    placeholder="••••••••" placeholderTextColor="rgba(248,245,239,0.34)"
                    secureTextEntry={!shown} autoComplete="password" value={password}
                    onChangeText={setPassword} onSubmitEditing={signIn} accessibilityLabel="Mot de passe"
                    selectionColor="#E3C089"
                  />
                  <Pressable
                    onPress={() => setShown((v) => !v)}
                    accessibilityRole="button"
                    accessibilityLabel={shown ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    style={s.eye}
                  >
                    <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={18} color="rgba(248,245,239,0.5)" />
                  </Pressable>
                </View>
              </View>
              {!!error && (
                <View style={s.errorRow}>
                  <Ionicons name="alert-circle-outline" size={15} color="#FF8A94" />
                  <Text style={[TEXT.small, { color: '#FF8A94', flex: 1 }]}>{error}</Text>
                </View>
              )}
            </Reveal>

            <Reveal delay={230} style={{ marginTop: 18 }}>
              <PressScale onPress={signIn} disabled={busy || !ready}>
                {ready
                  ? (
                    <GradientSurface colors={GOLD} radius={16}>
                      <View style={s.button}>
                        {busy
                          ? <ActivityIndicator color="#20180C" />
                          : <Text style={[TEXT.bodyMedium, { color: '#20180C', fontSize: 16 }]}>Se connecter</Text>}
                      </View>
                    </GradientSurface>
                  )
                  : (
                    <View style={[s.button, { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(248,245,239,0.12)', backgroundColor: 'rgba(248,245,239,0.04)' }]}>
                      <Text style={[TEXT.bodyMedium, { color: 'rgba(248,245,239,0.35)', fontSize: 16 }]}>Se connecter</Text>
                    </View>
                  )}
              </PressScale>
            </Reveal>

          </View>
        </KeyboardAvoidingView>
        <Reveal delay={300}>
          <View style={s.foot}>
            <Ionicons name="lock-closed-outline" size={12} color="rgba(248,245,239,0.38)" />
            <Text style={[TEXT.micro, { color: 'rgba(248,245,239,0.38)', fontSize: 11 }]}>
              Tes données restent chez toi, sur ton Supabase.
            </Text>
          </View>
        </Reveal>
      </SafeAreaView>
    </InkBackdrop>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { justifyContent: 'center' },
  form: { paddingHorizontal: 26 },
  markRow: { marginBottom: 22 },
  mark: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: FONT.serif, fontSize: 26, color: '#20180C', lineHeight: 30 },
  input: {
    borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16,
  },
  eye: { position: 'absolute', right: 6, top: 0, bottom: 0, width: 40, alignItems: 'center', justifyContent: 'center' },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 2 },
  button: { height: 52, alignItems: 'center', justifyContent: 'center' },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingBottom: 14 },
});
