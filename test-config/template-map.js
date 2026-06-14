const map = {
  destructWithRest_destruct_template: `
  const { Text, Image: AliasImage } = rest;
  console.log(
    "desctruct",
    "rest destruct",
    Text,
    "rest destruct rename",
    AliasImage,
  );`,
  destructWithRest_memberExpressionReidentify_template: `
  const obj = { view: rest.View };
  const obj1 = { view: rest["View"] };
  const arr = [rest.View];
  const arr1 = [rest["View"]];
  const AliasView = rest.View;
  const AliasView1 = rest["View"];
  const test = () => {};
  test(rest.View);
  test(rest["View"]);`,
  destructWithRest_memberExpressionScope_template: `
  function test() {
    console.log(
      "inner scope should be replaced",
      "member expression dot",
      rest.View,
      "member expression square brackets",
      rest["View"],
    );
  }`,
  destructWithRest_memberExpression_template: `
  console.log(
  "desctruct",
  "rest member dot",
  rest.Text,
  "rest member square brackets",
  rest["Image"],
  );`,
  namespace_destruct_template: `
  const { View, Text: aliasText } = ReactNative;
  console.log("desctruct", View, "desctruct with rename", aliasText);`,
  namespace_memberExpression_template: `console.log(
  "member expression dot",
  ReactNative.View,
  "member expression square brackets",
  ReactNative["View"],
  );`,
  namespace_memberExpressionScope_template: `
  function test() {
  console.log(
    "inner scope should be replaced",
    "member expression dot",
    ReactNative.View,
    "member expression square brackets",
    ReactNative["View"],
  );
  }`,
  namespace_memberExpressionReidentify_template: `
  const obj = { view: ReactNative.View };
  const obj1 = { view: ReactNative["View"] };
  const arr = [ReactNative.View];
  const arr1 = [ReactNative["View"]];
  const AliasView = ReactNative.View;
  const AliasView1 = ReactNative["View"];
  const test = () => {};
  test(ReactNative.View);
  test(ReactNative["View"]);`,
};

export default map;
