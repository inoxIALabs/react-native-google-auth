import {
  type ConfigPlugin,
  IOSConfig,
  createRunOncePlugin,
  withInfoPlist,
} from 'expo/config-plugins';

const pkg = require('../../package.json');

type Options = { iosClientId: string };

// The host owns Firebase configuration. Credential Manager only needs the
// web client ID supplied to signIn, so the Android project needs no edits.
const withGoogleAuth: ConfigPlugin<Options> = (config, options) => {
  const id = options?.iosClientId;
  if (!id || !/^\d+-[a-z0-9_-]+\.apps\.googleusercontent\.com$/i.test(id)) {
    throw new Error('GoogleAuth requires a valid iosClientId.');
  }
  const scheme = id.split('.').reverse().join('.');
  return withInfoPlist(config, (ios) => {
    ios.modResults.GIDClientID = id;
    if (!IOSConfig.Scheme.hasScheme(scheme, ios.modResults)) {
      ios.modResults = IOSConfig.Scheme.appendScheme(scheme, ios.modResults);
    }
    return ios;
  });
};

export default createRunOncePlugin(withGoogleAuth, pkg.name, pkg.version);
