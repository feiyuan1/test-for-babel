const loadRN = function () {
  return import("react-native");
};
loadRN().then(function (module) {
  const { View, ...rest } = module;
  console.log("function callback", module.View, View, rest.Text);
});

loadRN().then(({ View, ...rest }) => {
  `${destructWithRest_destruct_template}`;
});
