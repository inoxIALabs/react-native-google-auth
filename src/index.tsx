import NativeGoogleAuth from './NativeGoogleAuth';

export type GoogleAuthErrorCode =
  | 'INVALID_CONFIG'
  | 'IN_PROGRESS'
  | 'NO_PRESENTER'
  | 'NO_CREDENTIAL'
  | 'PROVIDER_UNAVAILABLE'
  | 'INVALID_CREDENTIAL'
  | 'SIGN_IN_ERROR'
  | 'SIGN_OUT_ERROR';

let busy = false;

function failure(code: GoogleAuthErrorCode) {
  return Object.assign(new Error(code), { code });
}

/** An explicit button press yields a Google ID token, or null on user cancellation. */
async function signIn(webClientId: string): Promise<string | null> {
  if (
    typeof webClientId !== 'string' ||
    !/^\d+-[a-z0-9_-]+\.apps\.googleusercontent\.com$/i.test(webClientId)
  ) {
    throw failure('INVALID_CONFIG');
  }
  if (busy) throw failure('IN_PROGRESS');
  busy = true;
  try {
    const token = await NativeGoogleAuth.signIn(webClientId);
    if (token === null) return null;
    if (typeof token !== 'string' || !token.trim()) {
      throw failure('INVALID_CREDENTIAL');
    }
    return token;
  } finally {
    busy = false;
  }
}

/** Clear the provider session without revoking the user's OAuth grants. */
async function signOut(): Promise<void> {
  if (busy) throw failure('IN_PROGRESS');
  busy = true;
  try {
    await NativeGoogleAuth.signOut();
  } finally {
    busy = false;
  }
}

export const GoogleAuth = { signIn, signOut };
