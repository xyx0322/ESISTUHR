const { build } = require('../package.json');

function requireStoreValue(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Set ${name} to the value from your Microsoft Partner Center product identity.`);
  }
  return value;
}

module.exports = {
  ...build,
  appx: {
    ...build.appx,
    identityName: requireStoreValue('ESISTUHR_APPX_IDENTITY_NAME'),
    publisher: requireStoreValue('ESISTUHR_APPX_PUBLISHER'),
    publisherDisplayName: requireStoreValue('ESISTUHR_APPX_PUBLISHER_DISPLAY_NAME'),
  },
};
