import { GoogleSignIn } from '../index';
import NativeGoogleSignIn from '../NativeGoogleSignIn';

jest.mock('../NativeGoogleSignIn', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
}));

const client = '123-example.apps.googleusercontent.com';
const native = jest.mocked(NativeGoogleSignIn);

beforeEach(() => jest.clearAllMocks());

it('passes the web client ID and returns only the ID token', async () => {
  native.signIn.mockResolvedValueOnce('test-token');
  await expect(GoogleSignIn.signIn(client)).resolves.toBe('test-token');
  expect(native.signIn).toHaveBeenCalledWith(client);
});

it('does not retry a cancelled picker', async () => {
  native.signIn.mockResolvedValueOnce(null);
  await expect(GoogleSignIn.signIn(client)).resolves.toBeNull();
  expect(native.signIn).toHaveBeenCalledTimes(1);
});

it.each(['', 'invalid', '123-test.apps.googleusercontent.com.invalid'])(
  'rejects invalid configuration before presentation (%s)',
  async (value) => {
    await expect(GoogleSignIn.signIn(value)).rejects.toMatchObject({
      code: 'INVALID_CONFIG',
    });
    expect(native.signIn).not.toHaveBeenCalled();
  }
);

it.each(['', '  ', undefined])(
  'rejects a missing token (%s)',
  async (token) => {
    native.signIn.mockResolvedValueOnce(token as string);
    await expect(GoogleSignIn.signIn(client)).rejects.toMatchObject({
      code: 'INVALID_CREDENTIAL',
    });
  }
);

it.each([
  'INVALID_CONFIG',
  'NO_CREDENTIAL',
  'NO_PRESENTER',
  'PROVIDER_UNAVAILABLE',
  'SIGN_IN_ERROR',
])('preserves %s and releases the picker for a retry', async (code) => {
  native.signIn.mockRejectedValueOnce({ code }).mockResolvedValueOnce('token');
  await expect(GoogleSignIn.signIn(client)).rejects.toMatchObject({ code });
  await expect(GoogleSignIn.signIn(client)).resolves.toBe('token');
});

it('prevents a second prompt and overlapping sign-out', async () => {
  native.signIn.mockResolvedValueOnce(null);
  const first = GoogleSignIn.signIn(client);
  const second = GoogleSignIn.signIn(client);
  const exit = GoogleSignIn.signOut();
  await expect(second).rejects.toMatchObject({ code: 'IN_PROGRESS' });
  await expect(exit).rejects.toMatchObject({ code: 'IN_PROGRESS' });
  await first;
  expect(native.signIn).toHaveBeenCalledTimes(1);
  expect(native.signOut).not.toHaveBeenCalled();
});

it('clears a restored session without a prior sign-in and unlocks after failure', async () => {
  native.signOut.mockRejectedValueOnce({ code: 'SIGN_OUT_ERROR' });
  const exit = GoogleSignIn.signOut();
  const login = GoogleSignIn.signIn(client);
  await expect(exit).rejects.toMatchObject({ code: 'SIGN_OUT_ERROR' });
  await expect(login).rejects.toMatchObject({ code: 'IN_PROGRESS' });
  await GoogleSignIn.signOut();
  expect(native.signOut).toHaveBeenCalledTimes(2);
});
