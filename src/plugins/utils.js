import babelTypes from "@babel/types";
import { functionNodeType } from "./constants.js";
import mapList from "./maplist.js";

export { babelTypes };
const isBindingIdentifier = (targetName, path, identifier) => {
  try {
    if (targetName !== identifier.name) {
      return false;
    }
    const binding = path.scope.getBinding(identifier.name);
    if (binding && binding.identifier === identifier) {
      return true;
    }
    return false;
  } catch (e) {
    console.log("passed path or identifier unexpected:", e);
  }
};

/**
 * @param {Property[]} properties
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
const replaceObjectPatternPropertyName = (property, map = mapList) => {
  const mappedName = map[property.key.name];
  if (!mappedName) {
    return;
  }
  property.key = babelTypes.identifier(mappedName);
};

const replaceObjectPatternRestName = ({ rootPath, restElement }) => {
  const { argument: restParam } = restElement;
  replacePathObjectPropertyName(rootPath, restParam);
};

const replaceObjectPatternName = ({ rootPath, properties, map = mapList }) => {
  properties.forEach((property) => {
    if (babelTypes.isObjectProperty(property)) {
      replaceObjectPatternPropertyName(property, map);
      return;
    }
    if (babelTypes.isRestElement(property)) {
      replaceObjectPatternRestName({
        rootPath,
        restElement: property,
      });
    }
  });
};

/**
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
const replaceNonMemberPropertyName = (property, map = mapList) => {
  const mappedName = map[property.name];
  if (mappedName) {
    return babelTypes.identifier(mappedName);
  }
  return property;
};

/**
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
const replaceComputedMemberPropertyName = (node, map = mapList) => {
  const mappedName = map[node.property.value];
  if (mappedName) {
    node.property = babelTypes.StringLiteral(mappedName);
  }
};

const replaceMemberPropertyName = (memberPath, identifier) => {
  const memberNode = memberPath.node;

  if (!isBindingIdentifier(memberNode.object.name, memberPath, identifier)) {
    return;
  }

  if (memberNode.computed) {
    replaceComputedMemberPropertyName(memberNode);
    return;
  }
  memberNode.property = replaceNonMemberPropertyName(memberNode.property);
};

const replaceVariableDeclatorLeftName = ({
  rootPath,
  declaratorPath,
  identifier,
}) => {
  const { init, id } = declaratorPath.node;
  if (!isBindingIdentifier(init.name, declaratorPath, identifier)) {
    return;
  }
  /**
   * object 解构
   */
  if (babelTypes.isObjectPattern(id)) {
    replaceObjectPatternName({
      rootPath,
      properties: id.properties,
    });
    return;
  }
  /**
   * 被赋予给了其他 identifier
   */
  if (babelTypes.isIdentifier(id)) {
    replacePathObjectPropertyName(rootPath, id);
  }
};

export const replacePathObjectPropertyName = (path, identifier) => {
  path.traverse({
    /**
     * MemberExpression computed & uncomputed way
     */
    MemberExpression(memberPath) {
      replaceMemberPropertyName(memberPath, identifier);
    },
    /**
     * ObjectPattern
     * reidentify
     */
    VariableDeclarator(declaratorPath) {
      replaceVariableDeclatorLeftName({
        rootPath: path,
        declaratorPath,
        identifier,
      });
    },
  });
};

const transformThenHandler = (node, path) => {
  const param = node.params[0];
  /**
   * function arg 解构
   */
  if (babelTypes.isObjectPattern(param)) {
    replaceObjectPatternName({
      rootPath: path,
      properties: param.properties,
    });
    return;
  }

  /**
   * function body
   */
  replacePathObjectPropertyName(path, param);
};

const getFunctionNodeFromDeclaration = (declarationNode) => {
  if (declarationNode.type === "VariableDeclarator") {
    return declarationNode.init;
  }
  if (declarationNode.type === "FunctionDeclaration") {
    return declarationNode;
  }
  return null;
};

const transformRecursivelyThenHandler = (node, path) => {
  if (functionNodeType.includes(node.type)) {
    transformThenHandler(node, path);
    return;
  }
  if (node.type === "Identifier") {
    const declaratorPath = findIdentifierDelaratorPath(path, node);
    const declarationNode = declaratorPath.node;
    const functionNode = getFunctionNodeFromDeclaration(declarationNode);
    if (!functionNode) {
      return;
    }
    if (functionNodeType.includes(functionNode.type)) {
      transformThenHandler(functionNode, declaratorPath);
      return;
    }
    transformRecursivelyThenHandler(functionNode, declaratorPath);
    return;
  }
};

export const replaceThenCallbackInner = (thenCallingPath) => {
  if (!thenCallingPath.isCallExpression()) {
    return;
  }
  const [thenCallbackNode] = thenCallingPath.node.arguments;
  // 找到 then 方法中的回调函数
  if (thenCallbackNode) {
    transformRecursivelyThenHandler(thenCallbackNode, thenCallingPath);
  }
};

const findIdentifierDelaratorPath = (identifierPath, identifier) => {
  const binding = identifierPath.scope.getBinding(identifier.name);
  return binding.path;
};

const findFunctionPath = (path) => {
  const parentPath = path.parentPath;
  if (parentPath.isProgram()) {
    return null;
  }

  if (functionNodeType.includes(parentPath.type)) {
    return parentPath;
  }

  return findFunctionPath(parentPath);
};

export const findFunctionScopePath = (path) => {
  if (path.isFunctionDeclaration()) {
    return path;
  }
  if (path.isFunctionExpression() || path.isArrowFunctionExpression()) {
    return path.parentPath;
  }
  throw new Error(`存在遗漏的 functionNodeType${path.type}`);
};

export const findFunctionIdentifier = (path) => {
  if (path.isFunctionDeclaration()) {
    return path.node.id;
  }
  if (path.isVariableDeclarator()) {
    return path.node.id;
  }
  if (path.isAssignmentExpression()) {
    return path.node.left;
  }
  throw new Error(`未知的函数声明类型${path.type}`);
};
