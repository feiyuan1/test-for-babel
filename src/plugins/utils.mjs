import babelTypes from "@babel/types";
import mapList from "./maplist.mjs";
import { returnStatement } from "@babel/types";
import { functionNodeType } from "./constants.mjs";

export { babelTypes };
export const isBindingIdentifier = (targetName, path, identifier) => {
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

// TODO 目前方案是修改入参
/**
 * @param {Property[]} properties
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
const replaceObjectPatternPropertyName = (property, map = mapList) => {
  const mappedName = map[property.key.name];
  if (!mappedName) {
    return;
  }
  property.key.name = mappedName;
};

const replaceObjectPatternRestName = ({ rootPath, restElement }) => {
  const { argument: restParam } = restElement;
  replacePathObjectPropertyName(rootPath, restParam);
};

export const replaceObjectPatternName = ({
  rootPath,
  properties,
  map = mapList,
}) => {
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

// TODO 目前方案是修改入参
/**
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
export const replaceNonMemberPropertyName = (property, map = mapList) => {
  const mappedName = map[property.name];
  if (mappedName) {
    property.name = mappedName;
  }
};

// TODO 目前方案是修改入参
/**
 * @param {Map<'originalKey', 'replacedKey'>} map
 */
export const replaceComputedMemberPropertyName = (node, map = mapList) => {
  const mappedName = map[node.property.value];
  if (mappedName) {
    node.property = babelTypes.StringLiteral(mappedName);
  }
};

export const replaceMemberPropertyName = (memberPath, identifier) => {
  const memberNode = memberPath.node;

  if (!isBindingIdentifier(memberNode.object.name, memberPath, identifier)) {
    return;
  }

  if (memberNode.computed) {
    replaceComputedMemberPropertyName(memberNode);
    return;
  }
  replaceNonMemberPropertyName(memberNode.property);
};

export const replaceVariableDeclatorLeftName = ({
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

// TODO 从处理 reidentify 开始，这里的命名已经不对了
export const replacePathObjectPropertyName = (path, identifier) => {
  /**
   * TODO 作为 callback-arg【CallExpression】 / 对象 【ObjectExpression、AssignmentExpression】/ array 【ArrayExpression、AssignmentExpression】/ async await
   * - 【不考虑】export 实现难度高
   * - 【已实现】重新声明变量【VariableDeclator】
   * - 【优先级最高】return【ReturnStatement】
   *  - 除了 import('') 这种 case 外还有其他的常见 case 吗？
   *  - const aliasThen = promise.then
   *  - 这有啥场景吗？aliasThen(cb) cb应该也会在 promise resolve 的时候调用的
   *  - 。。。
   * - callback-arg【CallExpression】
   *  - 本身从 thenCallbackNode 中取出 param 处理就是属于这种情况
   *
   * More
   * 这里考虑的只是 identifier，还有很多其他表达式 MemberExpression（obj.then）/ CallExpression(import(""))
   * 如果要抽象的话，这些情况肯定都需要适用
   */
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
    // TODO reidentify 只考虑了初始化变量的情况，没有考虑仅赋值的情况：let a; a = identifier【AssignmentExpression】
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

  //【fail】找到 node 所在 scope, 尝试调用 scope.rename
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
    const declaratorPath = findIdentifierDelarationPath(path, node);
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
    // TODO then 属性别名分析
    return;
  }
  const [thenCallbackNode] = thenCallingPath.node.arguments;
  // 找到 then 方法中的回调函数
  if (thenCallbackNode) {
    transformRecursivelyThenHandler(thenCallbackNode, thenCallingPath);
  }
};

const findIdentifierDelarationPath = (identifierPath, identifier) => {
  const binding = identifierPath.scope.getBinding(identifier.name);
  return binding.path;
};

export const findFunctionPath = (path) => {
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
  throw new Error("存在遗漏的 functionNodeType", path.type);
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
  throw new Error("未知的函数声明类型", path.type);
};
