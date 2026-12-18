import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { GoogleSignIn } from '@inoxialabs/react-native-google-sign-in';

const messages = {
  ready: 'Ready',
  signingIn: 'Signing in…',
  signingOut: 'Signing out…',
  signedOut: 'Provider session cleared',
  received: 'Received a Google ID token',
  cancelled: 'Sign-in cancelled',
  invalid:
    'Check the web client ID and native OAuth settings in the example README.',
  failed: 'Google sign-in failed. Please try again.',
};

export default function App() {
  const dark = useColorScheme() === 'dark';
  const styles = dark ? darkStyles : lightStyles;
  const [client, setClient] = useState('');
  const [status, setStatus] = useState<keyof typeof messages>('ready');
  const busy = status === 'signingIn' || status === 'signingOut';
  const canSignIn = !busy && !!client.trim();
  const failed = status === 'invalid' || status === 'failed';

  async function run(action: 'signIn' | 'signOut') {
    Keyboard.dismiss();
    setStatus(action === 'signOut' ? 'signingOut' : 'signingIn');
    try {
      if (action === 'signOut') {
        await GoogleSignIn.signOut();
        setStatus('signedOut');
      } else {
        const token = await GoogleSignIn.signIn(client.trim());
        setStatus(token === null ? 'cancelled' : 'received');
      }
    } catch (error) {
      const invalidConfig =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'INVALID_CONFIG';
      setStatus(invalidConfig ? 'invalid' : 'failed');
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {Platform.OS === 'android' && (
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      )}
      <View style={styles.panel}>
        <Text style={styles.eyebrow}>REACT NATIVE EXAMPLE</Text>
        <Text accessibilityRole="header" style={styles.title}>
          Google Sign-In
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Web client ID</Text>
          <TextInput
            accessibilityLabel="Web client ID"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            clearButtonMode="while-editing"
            editable={!busy}
            placeholder="Paste your client ID"
            placeholderTextColor={styles.hint.color}
            style={styles.input}
            value={client}
            onChangeText={setClient}
          />
          <Text style={styles.hint}>
            Use the web OAuth client from Google Cloud.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSignIn }}
            disabled={!canSignIn}
            onPress={() => run('signIn')}
            style={({ pressed }) => [
              styles.signIn,
              (!canSignIn || pressed) && styles.dim,
            ]}
          >
            <Image
              source={require('./google.png')}
              style={styles.logo}
              accessible={false}
            />
            <Text style={styles.signInText}>Sign in with Google</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={() => run('signOut')}
            style={({ pressed }) => [
              styles.signOut,
              (busy || pressed) && styles.dim,
            ]}
          >
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.status}>
          {busy ? (
            <ActivityIndicator size="small" color={styles.signOutText.color} />
          ) : (
            <View
              style={[
                styles.dot,
                failed && styles.error,
                status === 'cancelled' && styles.neutral,
              ]}
            />
          )}
          <Text accessibilityLiveRegion="polite" style={styles.message}>
            {messages[status]}
          </Text>
        </View>
        {status === 'ready' && (
          <Text style={styles.hint}>
            You can test sign-out without a client ID.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

function createStyles(dark: boolean) {
  const text = dark ? '#F3F5FA' : '#162238';
  const muted = dark ? '#AFBBD0' : '#59687E';
  const accent = dark ? '#96BEFF' : '#215BC4';
  const background = dark ? '#10141C' : '#F3F6FB';

  return StyleSheet.create({
    screen: { backgroundColor: background },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingTop: (StatusBar.currentHeight ?? 0) + 32,
      paddingBottom: 48,
    },
    panel: { width: '100%', maxWidth: 440, alignSelf: 'center', gap: 8 },
    eyebrow: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.4,
      color: accent,
    },
    title: { fontSize: 36, fontWeight: '700', letterSpacing: -1, color: text },
    card: {
      marginVertical: 16,
      padding: 20,
      paddingBottom: 10,
      gap: 10,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: dark ? '#323C4D' : '#DDE4EF',
      backgroundColor: dark ? '#1B2230' : '#FFFFFF',
    },
    label: { fontSize: 16, fontWeight: '600', color: text },
    input: {
      minHeight: 50,
      paddingHorizontal: 14,
      fontSize: 16,
      color: text,
      borderWidth: 1,
      borderRadius: 10,
      borderColor: dark ? '#687891' : '#A0AFC4',
    },
    hint: { fontSize: 14, lineHeight: 20, color: muted },
    signIn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      marginTop: 12,
      padding: 12,
      minHeight: 48,
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#747775',
      borderRadius: 24,
    },
    logo: { width: 20, height: 20 },
    signInText: {
      flexShrink: 1,
      fontSize: 16,
      fontWeight: '500',
      color: '#1F1F1F',
    },
    signOut: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
    signOutText: { fontSize: 16, fontWeight: '600', color: accent },
    dim: { opacity: 0.5 },
    status: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: dark ? '#49D5A0' : '#09865F',
    },
    error: { backgroundColor: dark ? '#FF8383' : '#C53030' },
    neutral: { backgroundColor: muted },
    message: { flex: 1, fontSize: 16, fontWeight: '600', color: text },
  });
}

const lightStyles = createStyles(false);
const darkStyles = createStyles(true);
