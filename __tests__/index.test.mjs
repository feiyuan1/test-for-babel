import { transformSync } from "@babel/core";
import fs from "fs";
import path from "path";
import plugin from "../src/plugins/babel-plugin-react-native-web-adapter.mjs";
import templatemMap from "../test-config/template-map";

const sources = fs.readdirSync(path.resolve("./test_sources"), {
  recursive: true,
});

const parseTemplate = (input) => {
  return input.replace(/\`\$\{(.+\_template)\}\`[\;]?/, (_, templateName) => {
    return templatemMap[templateName];
  });
};

sources.forEach((item) => {
  if (!item.match(/.+\..+/)) {
    return;
  }
  const inputPath = path.resolve("./test_sources/", item);
  const input = parseTemplate(fs.readFileSync(inputPath, "utf-8"));
  // console.log("【test source content】", input);
  const { code: output } = transformSync(input, {
    plugins: ["@babel/plugin-syntax-jsx", plugin],
  });
  // console.log("【test ouput】", output);
  it("test transform", () => {
    expect(output).toMatchSnapshot(inputPath);
  });
});
