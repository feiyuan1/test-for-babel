const loadRN = function () {
  return import("react-native");
};

const loadResult = loadRN();

loadResult.then(({ View, ...rest }) => {
  `${destructWithRest_destruct_template}`;
});

loadResult.then(function (module) {
  const { View, ...rest } = module;
  console.log("function callback", module.View, View, rest.Text);
});
