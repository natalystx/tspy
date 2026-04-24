export interface BaseNode {
  kind: NodeKind;
}

export type NodeKind =
  | "Program"
  | "VariableDeclaration"
  | "FunctionDeclaration"
  | "ReturnStatement"
  | "ExpressionStatement"
  | "BlockStatement"
  | "IfStatement"
  | "WhileStatement"
  | "DoWhileStatement"
  | "ForStatement"
  | "ForOfStatement"
  | "ForInStatement"
  | "ClassDeclaration"
  | "MethodDefinition"
  | "ClassProperty"
  | "ImportDeclaration"
  | "ImportNamespaceSpecifier"
  | "ExportDeclaration"
  | "TypeAliasDeclaration"
  | "InterfaceDeclaration"
  | "EnumDeclaration"
  | "EnumMember"
  | "TryStatement"
  | "CatchClause"
  | "ThrowStatement"
  | "SwitchStatement"
  | "SwitchCase"
  | "BreakStatement"
  | "ContinueStatement"
  | "Identifier"
  | "NumericLiteral"
  | "StringLiteral"
  | "BooleanLiteral"
  | "NullLiteral"
  | "UndefinedLiteral"
  | "ArrayExpression"
  | "ObjectExpression"
  | "ObjectProperty"
  | "BinaryExpression"
  | "UnaryExpression"
  | "LogicalExpression"
  | "AssignmentExpression"
  | "CallExpression"
  | "MemberExpression"
  | "ArrowFunctionExpression"
  | "FunctionExpression"
  | "TemplateLiteral"
  | "TemplateElement"
  | "ConditionalExpression"
  | "NewExpression"
  | "UpdateExpression"
  | "ThisExpression"
  | "SpreadElement"
  | "AwaitExpression"
  | "TypeAnnotation"
  | "TypeReference"
  | "UnionType"
  | "ArrayType"
  | "FunctionType"
  | "Parameter";

export interface Program extends BaseNode {
  kind: "Program";
  body: Statement[];
}

export type Statement =
  | VariableDeclaration
  | FunctionDeclaration
  | ReturnStatement
  | ExpressionStatement
  | BlockStatement
  | IfStatement
  | WhileStatement
  | DoWhileStatement
  | ForStatement
  | ForOfStatement
  | ForInStatement
  | ClassDeclaration
  | ImportDeclaration
  | ExportDeclaration
  | TypeAliasDeclaration
  | InterfaceDeclaration
  | EnumDeclaration
  | TryStatement
  | ThrowStatement
  | SwitchStatement
  | BreakStatement
  | ContinueStatement;

export interface VariableDeclaration extends BaseNode {
  kind: "VariableDeclaration";
  declarator: "const" | "let" | "var";
  name: Identifier;
  typeAnnotation: TypeAnnotation | null;
  initializer: Expression | null;
}

export interface FunctionDeclaration extends BaseNode {
  kind: "FunctionDeclaration";
  name: Identifier;
  params: Parameter[];
  returnType: TypeAnnotation | null;
  body: BlockStatement;
  isAsync: boolean;
}

export interface ReturnStatement extends BaseNode {
  kind: "ReturnStatement";
  value: Expression | null;
}

export interface ExpressionStatement extends BaseNode {
  kind: "ExpressionStatement";
  expression: Expression;
}

export interface BlockStatement extends BaseNode {
  kind: "BlockStatement";
  body: Statement[];
}

export interface IfStatement extends BaseNode {
  kind: "IfStatement";
  test: Expression;
  consequent: BlockStatement;
  alternate: IfStatement | BlockStatement | null;
}

export interface WhileStatement extends BaseNode {
  kind: "WhileStatement";
  test: Expression;
  body: BlockStatement;
}

export interface DoWhileStatement extends BaseNode {
  kind: "DoWhileStatement";
  test: Expression;
  body: BlockStatement;
}

export interface ForStatement extends BaseNode {
  kind: "ForStatement";
  init: VariableDeclaration | AssignmentExpression | null;
  test: Expression | null;
  update: Expression | null;
  body: BlockStatement;
}

export interface ForOfStatement extends BaseNode {
  kind: "ForOfStatement";
  left: Identifier | ArrayExpression;
  right: Expression;
  body: BlockStatement;
}

export interface ForInStatement extends BaseNode {
  kind: "ForInStatement";
  left: Identifier;
  right: Expression;
  body: BlockStatement;
}

export interface ClassDeclaration extends BaseNode {
  kind: "ClassDeclaration";
  name: Identifier;
  superClass: Expression | null;
  body: (MethodDefinition | ClassProperty)[];
  implements: TypeReference[];
}

export interface ClassProperty extends BaseNode {
  kind: "ClassProperty";
  key: Identifier;
  typeAnnotation: TypeAnnotation | null;
  initializer: Expression | null;
  isStatic: boolean;
  readonly: boolean;
}

export interface MethodDefinition extends BaseNode {
  kind: "MethodDefinition";
  key: Identifier;
  kind_type: "method" | "constructor" | "get" | "set";
  isStatic: boolean;
  params: Parameter[];
  returnType: TypeAnnotation | null;
  body: BlockStatement;
  isAsync: boolean;
}

export interface ImportDeclaration extends BaseNode {
  kind: "ImportDeclaration";
  specifiers: Identifier[];
  defaultSpecifier: Identifier | null;
  namespaceSpecifier: Identifier | null;
  source: StringLiteral;
}

export interface ExportDeclaration extends BaseNode {
  kind: "ExportDeclaration";
  isDefault: boolean;
  declaration: VariableDeclaration | FunctionDeclaration | ClassDeclaration;
}

export interface TypeAliasDeclaration extends BaseNode {
  kind: "TypeAliasDeclaration";
  name: Identifier;
  typeParameters: Identifier[];
  definition: TypeNode;
}

export interface InterfaceDeclaration extends BaseNode {
  kind: "InterfaceDeclaration";
  name: Identifier;
  extends: TypeReference[];
  members: ObjectProperty[];
}

export interface EnumDeclaration extends BaseNode {
  kind: "EnumDeclaration";
  name: Identifier;
  members: EnumMember[];
}

export interface EnumMember extends BaseNode {
  kind: "EnumMember";
  name: Identifier;
  value: Expression | null;
}

export interface TryStatement extends BaseNode {
  kind: "TryStatement";
  block: BlockStatement;
  handler: CatchClause | null;
  finalizer: BlockStatement | null;
}

export interface CatchClause extends BaseNode {
  kind: "CatchClause";
  param: Identifier | null;
  body: BlockStatement;
}

export interface ThrowStatement extends BaseNode {
  kind: "ThrowStatement";
  value: Expression;
}

export interface SwitchStatement extends BaseNode {
  kind: "SwitchStatement";
  discriminant: Expression;
  cases: SwitchCase[];
}

export interface SwitchCase extends BaseNode {
  kind: "SwitchCase";
  test: Expression | null;
  consequent: Statement[];
}

export interface BreakStatement extends BaseNode {
  kind: "BreakStatement";
}

export interface ContinueStatement extends BaseNode {
  kind: "ContinueStatement";
}

export type Expression =
  | Identifier
  | NumericLiteral
  | StringLiteral
  | BooleanLiteral
  | NullLiteral
  | UndefinedLiteral
  | ArrayExpression
  | ObjectExpression
  | BinaryExpression
  | UnaryExpression
  | LogicalExpression
  | AssignmentExpression
  | CallExpression
  | MemberExpression
  | ArrowFunctionExpression
  | FunctionExpression
  | TemplateLiteral
  | ConditionalExpression
  | NewExpression
  | UpdateExpression
  | ThisExpression
  | SpreadElement
  | AwaitExpression;

export interface Identifier extends BaseNode {
  kind: "Identifier";
  name: string;
}

export interface NumericLiteral extends BaseNode {
  kind: "NumericLiteral";
  value: number;
}

export interface StringLiteral extends BaseNode {
  kind: "StringLiteral";
  value: string;
}

export interface BooleanLiteral extends BaseNode {
  kind: "BooleanLiteral";
  value: boolean;
}

export interface NullLiteral extends BaseNode {
  kind: "NullLiteral";
}

export interface UndefinedLiteral extends BaseNode {
  kind: "UndefinedLiteral";
}

export interface ArrayExpression extends BaseNode {
  kind: "ArrayExpression";
  elements: (Expression | SpreadElement)[];
}

export interface ObjectExpression extends BaseNode {
  kind: "ObjectExpression";
  properties: ObjectProperty[];
}

export interface ObjectProperty extends BaseNode {
  kind: "ObjectProperty";
  key: Identifier | StringLiteral;
  value: Expression;
  computed: boolean;
  shorthand: boolean;
}

export interface BinaryExpression extends BaseNode {
  kind: "BinaryExpression";
  operator: BinaryOperator;
  left: Expression;
  right: Expression;
}

export type BinaryOperator =
  | "+" | "-" | "*" | "/" | "%" | "**"
  | "===" | "!==" | "==" | "!="
  | "<" | ">" | "<=" | ">="
  | "&" | "|" | "^" | "<<" | ">>";

export interface UnaryExpression extends BaseNode {
  kind: "UnaryExpression";
  operator: "!" | "-" | "+" | "~" | "typeof" | "void";
  operand: Expression;
}

export interface LogicalExpression extends BaseNode {
  kind: "LogicalExpression";
  operator: "&&" | "||" | "??";
  left: Expression;
  right: Expression;
}

export interface AssignmentExpression extends BaseNode {
  kind: "AssignmentExpression";
  operator: "=" | "+=" | "-=" | "*=" | "/=" | "%=" | "**=";
  left: Identifier | MemberExpression;
  right: Expression;
}

export interface CallExpression extends BaseNode {
  kind: "CallExpression";
  callee: Expression;
  args: (Expression | SpreadElement)[];
  typeArgs: TypeNode[];
}

export interface MemberExpression extends BaseNode {
  kind: "MemberExpression";
  object: Expression;
  property: Expression;
  computed: boolean;
}

export interface ArrowFunctionExpression extends BaseNode {
  kind: "ArrowFunctionExpression";
  params: Parameter[];
  returnType: TypeAnnotation | null;
  body: Expression | BlockStatement;
  isAsync: boolean;
}

export interface FunctionExpression extends BaseNode {
  kind: "FunctionExpression";
  name: Identifier | null;
  params: Parameter[];
  returnType: TypeAnnotation | null;
  body: BlockStatement;
  isAsync: boolean;
}

export interface TemplateLiteral extends BaseNode {
  kind: "TemplateLiteral";
  quasis: TemplateElement[];
  expressions: Expression[];
}

export interface TemplateElement extends BaseNode {
  kind: "TemplateElement";
  value: string;
  tail: boolean;
}

export interface ConditionalExpression extends BaseNode {
  kind: "ConditionalExpression";
  test: Expression;
  consequent: Expression;
  alternate: Expression;
}

export interface NewExpression extends BaseNode {
  kind: "NewExpression";
  callee: Expression;
  args: (Expression | SpreadElement)[];
}

export interface UpdateExpression extends BaseNode {
  kind: "UpdateExpression";
  operator: "++" | "--";
  argument: Expression;
  prefix: boolean;
}

export interface ThisExpression extends BaseNode {
  kind: "ThisExpression";
}

export interface SpreadElement extends BaseNode {
  kind: "SpreadElement";
  argument: Expression;
}

export interface AwaitExpression extends BaseNode {
  kind: "AwaitExpression";
  argument: Expression;
}

export type TypeNode =
  | TypeAnnotation
  | TypeReference
  | UnionType
  | ArrayType
  | FunctionType;

export interface TypeAnnotation extends BaseNode {
  kind: "TypeAnnotation";
  typeNode: TypeNode;
}

export interface TypeReference extends BaseNode {
  kind: "TypeReference";
  name: string;
  typeParams: TypeNode[];
}

export interface UnionType extends BaseNode {
  kind: "UnionType";
  types: TypeNode[];
}

export interface ArrayType extends BaseNode {
  kind: "ArrayType";
  elementType: TypeNode;
}

export interface FunctionType extends BaseNode {
  kind: "FunctionType";
  params: Parameter[];
  returnType: TypeNode;
}

export interface Parameter extends BaseNode {
  kind: "Parameter";
  name: Identifier;
  typeAnnotation: TypeAnnotation | null;
  defaultValue: Expression | null;
  rest: boolean;
}

export function isStatement(node: BaseNode): node is Statement {
  const kinds = new Set<NodeKind>([
    "VariableDeclaration", "FunctionDeclaration", "ReturnStatement",
    "ExpressionStatement", "BlockStatement", "IfStatement",
    "WhileStatement", "DoWhileStatement", "ForStatement",
    "ForOfStatement", "ForInStatement", "ClassDeclaration",
    "ImportDeclaration", "ExportDeclaration", "TypeAliasDeclaration",
    "InterfaceDeclaration", "EnumDeclaration", "TryStatement",
    "ThrowStatement", "SwitchStatement", "BreakStatement",
    "ContinueStatement",
  ]);
  return kinds.has(node.kind);
}

export function isExpression(node: BaseNode): node is Expression {
  const kinds = new Set<NodeKind>([
    "Identifier", "NumericLiteral", "StringLiteral", "BooleanLiteral",
    "NullLiteral", "UndefinedLiteral", "ArrayExpression",
    "ObjectExpression", "BinaryExpression", "UnaryExpression",
    "LogicalExpression", "AssignmentExpression", "CallExpression",
    "MemberExpression", "ArrowFunctionExpression", "FunctionExpression",
    "TemplateLiteral", "ConditionalExpression", "NewExpression",
    "UpdateExpression", "ThisExpression", "SpreadElement",
    "AwaitExpression",
  ]);
  return kinds.has(node.kind);
}
