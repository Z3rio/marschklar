// Installed as optional parts of expo-router, but only its drawer and JavaScript stack need them.
// Leaving their native code out makes the app smaller and gives reviewers less to read.
const none = { platforms: { android: null, ios: null } };

module.exports = {
  dependencies: {
    'react-native-gesture-handler': none,
    'react-native-reanimated': none,
    'react-native-worklets': none,
  },
};
