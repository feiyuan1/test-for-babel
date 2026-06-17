const parser = require("@babel/parser");

const code = `function add(a, b) { return a + b; }`;
const ast = parser.parse(code);

// JavaScript AST节点类型：
// File
//   └── Program
//        └── FunctionDeclaration(identifier='add')
//             ├── params: [Identifier('a'), Identifier('b')]
//             └── BlockStatement
//                  └── ReturnStatement
//                       └── BinaryExpression(operator='+')
//                            ├── left: Identifier('a')
//                            └── right: Identifier('b')

console.log(JSON.stringify(ast, null, 2));
// 关键节点：FunctionDeclaration, Identifier, BlockStatement,
//         ReturnStatement, BinaryExpression
