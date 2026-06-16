const handler = ({ View: AliasView, Text }) => {
  console.log("reactnative", AliasView, Text);
};

import("react-native").then(handler);
