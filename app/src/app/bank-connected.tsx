import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TEXT, useTheme } from '@/lib/theme';
import { withAlpha } from '@/components/surface';
import { Reveal } from '@/components/motion';
import { PrimaryButton } from '@/components/form';

/**
 * Résultat de la connexion d'une banque. C'est aussi l'adresse de retour de la banque
 * (selffinance://bank-connected?status=…&bank=…) : un seul écran, quel que soit le chemin.
 */
export default function BankConnected() {
  const t = useTheme();
  const { status, bank, accounts, new: fresh, message } =
    useLocalSearchParams<{ status?: string; bank?: string; accounts?: string; new?: string; message?: string }>();

  // Ouvert sans résultat (lien incomplet) : rien à montrer, retour à l'accueil.
  useEffect(() => {
    if (!status) router.replace('/');
  }, [status]);
  if (!status) return null;

  const ok = status === 'ok';
  const nAccounts = Number(accounts ?? 0);
  const nNew = Number(fresh ?? 0);
  const name = bank ?? 'La banque';
  const tint = ok ? t.success : t.danger;

  return (
    <SafeAreaView style={[s.flex, { backgroundColor: t.bg }]}>
      <View style={s.center}>
        <Reveal>
          <View style={[s.ring, { backgroundColor: withAlpha(tint, 0.12), borderColor: withAlpha(tint, 0.28) }]}>
            <Ionicons name={ok ? 'checkmark' : 'close'} size={40} color={tint} />
          </View>
        </Reveal>
        <Reveal delay={80}>
          <Text style={[TEXT.h1, { color: t.text, textAlign: 'center', marginTop: 22 }]}>
            {ok ? `${name} connectée` : 'Connexion impossible'}
          </Text>
          <Text style={[TEXT.body, { color: t.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 }]}>
            {ok
              ? nNew > 0
                ? `${nNew} compte${nNew > 1 ? 's' : ''} ajouté${nNew > 1 ? 's' : ''}. L'historique des 90 derniers jours arrive dans la minute.`
                : `Accès renouvelé (${nAccounts} compte${nAccounts > 1 ? 's' : ''}). La synchro reprend normalement.`
              : message ?? 'La banque n’a pas validé la connexion.'}
          </Text>
        </Reveal>
        <Reveal delay={140} style={{ alignSelf: 'stretch', marginTop: 26 }}>
          <PrimaryButton label="Voir mes comptes" onPress={() => router.dismissTo('/')} />
        </Reveal>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  ring: { width: 92, height: 92, borderRadius: 46, borderWidth: 1, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
});
