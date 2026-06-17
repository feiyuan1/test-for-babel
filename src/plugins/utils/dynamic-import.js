import { originalModuleName } from "../constants.mjs";

export const handleImportFunctionArg = (importPath, newModuleNameNode) => {
  const [urlNode] = importPath.node.arguments;
  if (urlNode.type === "StringLiteral") {
    if (urlNode.value === originalModuleName) {
      const newUrlNode = newModuleNameNode;
      importPath.node.arguments.shift();
      importPath.node.arguments.unshift(newUrlNode);
    }
    return;
  }
  if (urlNode.type === "ConditionalExpression") {
    const { consequent, alternate } = urlNode;
    if (consequent.type === "StringLiteral") {
      if (consequent.value === originalModuleName) {
        urlNode.consequent = newModuleNameNode;
      }
    }
    if (alternate.type === "StringLiteral") {
      if (alternate.value === originalModuleName) {
        urlNode.alternate = newModuleNameNode;
      }
    }
  }
};
