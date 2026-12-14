import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useLoad } from '@/lib/data';
import {
  ENVELOPES, Envelope, MIN_TRANSFER_PATTERN, ManualAccount, currentCash, deleteManualAccount, envelopeLabel,
  fetchManualAccount, saveManualAccount,
} from '@/lib/patrimoine';
import { amountInput, isoDay, parseAmount } from '@/lib/format';
import { transfersFromOnSave } from '@/lib/positions';
import { FONT, useTheme } from '@/lib/theme';
import { Chip, ErrorBox, Loading } from '@/components/ui';
import { BackLink, CurrencyPicker, DangerLink, Field, PrimaryButton, currencySymbol } from '@/components/form';
import { showAlert } from '@/lib/dialog';
import { goBack } from '@/lib/nav';

/** Création (sans `id`) ou modification d'un compte manuel. */
export default function AccountEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useLoad(() => (id ? fetchManualAccount(id) : Promise.resolve(null)), [id]);
  if (!id) return <AccountForm key="new" account={null} />;
  if (existing.error) return <Gone message={existing.error} onRetry={existing.reload} />;
  if (!existing.data) return <Loading />;
  return <AccountForm key={existing.data.id} account={existing.data} />;
}

/** Compte introuvable (supprimé) : message + retour à l'onglet. */
function Gone({ message, onRetry }: { message: string; onRetry: () => unknown }) {
  const t = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <View style={s.content}>
        <ErrorBox message={message} onRetry={onRetry} />
        <PrimaryButton label="Retour au Patrimoine" onPress={() => router.dismissTo('/patrimoine')} />
      </View>
    </SafeAreaView>
  );
}

function AccountForm({ account }: { account: ManualAccount | null }) {
  const t = useTheme();
  const [envelope, setEnvelope] = useState<Envelope>(account?.envelope ?? 'livret_a');
  const [name, setName] = useState(account?.name ?? '');
  const [institution, setInstitution] = useState(account?.institution ?? '');
  // Solde virements compris : enregistrer repart de cette valeur (pas de virement perdu ni compté deux fois).
  const [cash, setCash] = useState(account ? amountInput(currentCash(account)) : '');
  const [pattern, setPattern] = useState(account?.transfer_pattern ?? '');
  const [currency, setCurrency] = useState(account?.currency ?? 'EUR');
  const [busy, setBusy] = useState(false);

  const kind = ENVELOPES.find((e) => e.value === envelope)!.kind;
  const amount = cash.trim() === '' ? 0 : parseAmount(cash);
  const finalName = name.trim() || [envelopeLabel(envelope), institution.trim()].filter(Boolean).join(' ');
  const patternTooShort = pattern.trim().length > 0 && pattern.trim().length < MIN_TRANSFER_PATTERN;
  const valid = amount != null && finalName.length > 0 && !patternTooShort;

  async function save() {
    setBusy(true);
    try {
      const newId = await saveManualAccount({
        id: account?.id, name: finalName, institution, kind, envelope, cash_balance: amount ?? 0,
        currency: account?.sync_source ? account.currency : currency,
        transfer_pattern: account?.sync_source ? null : pattern,
        transfers_from: transfersFromOnSave(account, isoDay(new Date())),
      });
      if (account) goBack({ pathname: '/patrimoine/account/[id]', params: { id: account.id } });
      else router.replace({ pathname: '/patrimoine/account/[id]', params: { id: newId } });
    } catch (e) {
      showAlert('Compte', e instanceof Error ? e.message : String((e as { message?: string }).message ?? e));
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    showAlert(`Supprimer « ${account!.name} » ?`, 'Ses positions seront supprimées aussi.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          try {
            await deleteManualAccount(account!.id);
            // Ferme le formulaire et le détail du compte supprimé (navigate empilerait un nouvel onglet).
            router.dismissTo('/patrimoine');
          } catch (e) {
            showAlert('Compte', e instanceof Error ? e.message : String((e as { message?: string }).message ?? e));
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView edges={['top']} style={[s.flex, { backgroundColor: t.bg }]}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <BackLink label={account ? account.name : 'Patrimoine'} fallback={account ? { pathname: '/patrimoine/account/[id]', params: { id: account.id } } : '/patrimoine'} />
          <Text style={[s.title, { color: t.text }]}>{account ? 'Modifier le compte' : 'Nouveau compte'}</Text>

          <Text style={[s.label, { color: t.muted }]}>TYPE</Text>
          <View style={s.chips}>
            {ENVELOPES.map((e) => (
              <Chip key={e.value} label={e.label} on={envelope === e.value} onPress={() => setEnvelope(e.value)} />
            ))}
          </View>

          <Field label="Établissement" value={institution} onChangeText={setInstitution} placeholder="Fortuneo, Boursorama, Natixis…" />
          <Field label="Nom" value={name} onChangeText={setName} placeholder={finalName || 'Ex. PEA Fortuneo'} />
          {!account?.sync_source && (
            <>
              <CurrencyPicker value={currency} onChange={setCurrency} label="Devise du compte" />
              <Field
                label={`${kind === 'savings' ? 'Solde' : 'Liquidités'} (${currencySymbol(currency)})`}
                hint={kind === 'savings' ? undefined : 'Argent non investi sur le compte. Les titres s’ajoutent ensuite.'}
                value={cash} onChangeText={setCash} keyboardType="decimal-pad" placeholder="0,00"
              />
              <Field
                label="Libellé des virements (facultatif)"
                hint="Texte présent dans le libellé bancaire des virements vers ou depuis ce compte (ex. VIR S/ PEA). Ils s'ajoutent ou se retirent du solde automatiquement."
                value={pattern} onChangeText={setPattern} autoCapitalize="characters" placeholder="Ex. LIVRET A"
              />
              {patternTooShort && (
                <Text style={{ color: t.danger, fontSize: 12 }}>
                  Au moins {MIN_TRANSFER_PATTERN} caractères, sinon des opérations sans rapport seraient comptées.
                </Text>
              )}
            </>
          )}
          {amount == null && <Text style={{ color: t.danger }}>Montant invalide.</Text>}

          <PrimaryButton label={account ? 'Enregistrer' : 'Créer le compte'} onPress={save} disabled={!valid} busy={busy} />
          {account && <DangerLink label="Supprimer ce compte" onPress={remove} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  title: { fontFamily: FONT.serif, fontSize: 32, lineHeight: 36 },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
