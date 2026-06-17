const loadRN = () => {
  return import("react-native");
};
loadRN().then(function (module) {
  const { View, ...rest } = module;
  console.log("function callback", module.View, View, rest.Text);
});
loadRN().then(function ({ View, ...rest }) {
  console.log("function callback", View, rest.Text);
});
