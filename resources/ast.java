import com.github.javaparser.*;
import com.github.javaparser.ast.*;

String code = "public int add(int a, int b) { return a + b; }";
CompilationUnit cu = StaticJavaParser.parse(code);

// Java AST节点类型：
// CompilationUnit
//   └── ClassOrInterfaceDeclaration
//        └── MethodDeclaration(name='add', type='int')
//             ├── parameters: [Parameter(type='int', name='a'), ...]
//             ├── Body
//             │    └── ReturnStmt
//             │         └── BinaryExpr(operator='PLUS')
//             │              ├── left: NameExpr(name='a')
//             │              └── right: NameExpr(name='b')
//             └── modifiers: [public]

// 关键节点：CompilationUnit, MethodDeclaration, Parameter, 
//         ReturnStmt, BinaryExpr, NameExpr