const googleSignInPlugin = '@react-native-google-signin/google-signin';

module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const iosClientIdPrefix = iosClientId?.match(/^(.+)\.apps\.googleusercontent\.com$/)?.[1];
  const iosUrlScheme = iosClientIdPrefix
    ? `com.googleusercontent.apps.${iosClientIdPrefix}`
    : undefined;
  const plugins = (config.plugins ?? []).filter(
    (plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) !== googleSignInPlugin,
  );

  if (iosClientId && !iosUrlScheme) {
    throw new Error(
      'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID must be a Google iOS OAuth client ID.',
    );
  }

  if (iosUrlScheme) {
    plugins.push([googleSignInPlugin, { iosUrlScheme }]);
  }

  return { ...config, plugins };
};
