import { originalModuleName } from "../constants.mjs";
import {
  babelTypes,
  findFunctionIdentifier,
  findFunctionScopePath,
  replaceThenCallbackInner,
} from "../utils.mjs";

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

export const isImportCalled = (importCallExpressionNode) => {
  if (!babelTypes.isCallExpression(importCallExpressionNode)) {
    return false;
  }

  return importCallExpressionNode.callee.type === "Import";
};

export const isImportCalledWithThen = (thenMemberExpressionnode) => {
  if (!isImportCalled(thenMemberExpressionnode.object)) {
    return false;
  }
  return thenMemberExpressionnode.property.name === "then";
};

const transformReturnedPromiseAssignVariable = (vairableBinding) => {
  vairableBinding.referencePaths.forEach((refPath) => {
    if (!refPath.parentPath.isMemberExpression()) {
      return;
    }
    if (refPath.parentPath.node.property.name === "then") {
      replaceThenCallbackInner(refPath.parentPath.parentPath);
      return;
    }
  });
};

const isReturnedImportPromiseFunc = (functionPath) => {
  const functionBlock = functionPath.node.body;
  if (!babelTypes.isBlockStatement(functionBlock)) {
    return isImportCalled(functionBlock);
  }
  const functionBody = functionBlock.body;
  const returnStatement = functionBody.find((statement) =>
    babelTypes.isReturnStatement(statement),
  );
  if (!returnStatement || !isImportCalled(returnStatement.argument)) {
    return false;
  }
  return true;
};

export const transformReturnedImportPromise = (functionPath) => {
  if (!isReturnedImportPromiseFunc(functionPath)) {
    return;
  }
  const functionScopePath = findFunctionScopePath(functionPath);
  const fcIdentifier = findFunctionIdentifier(functionScopePath);
  const fcBinding = functionPath.scope.getBinding(fcIdentifier.name);
  fcBinding.referencePaths.forEach((referencePath) => {
    const fcCalledPath = referencePath.parentPath;
    const fcCalledScopePath = fcCalledPath.parentPath;
    if (!fcCalledPath.isCallExpression()) {
      return;
    }
    // call immediately
    if (fcCalledScopePath.isMemberExpression()) {
      if (fcCalledScopePath.node.property.name === "then") {
        replaceThenCallbackInner(fcCalledScopePath.parentPath);
      }
      return;
    }
    // assign-variable
    if (fcCalledScopePath.isVariableDeclarator()) {
      const vairableBinding = fcCalledScopePath.scope.getBinding(
        fcCalledScopePath.node.id.name,
      );
      transformReturnedPromiseAssignVariable(vairableBinding);
      return;
    }
  });
};
