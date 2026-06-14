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
};

export default map;
