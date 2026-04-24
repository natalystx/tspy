import type {
  // Program
  Program,
  // Statements
  VariableDeclaration,
  FunctionDeclaration,
  ReturnStatement,
  ExpressionStatement,
  BlockStatement,
  IfStatement,
  WhileStatement,
  ForStatement,
  ForOfStatement,
  ClassDeclaration,
  MethodDefinition,
  ImportDeclaration,
  ExportDeclaration,
  TypeAliasDeclaration,
  // Expressions
  Identifier,
  NumericLiteral,
  StringLiteral,
  BooleanLiteral,
  NullLiteral,
  UndefinedLiteral,
  ArrayExpression,
  ObjectExpression,
  ObjectProperty,
  BinaryExpression,
  UnaryExpression,
  LogicalExpression,
  AssignmentExpression,
  CallExpression,
  MemberExpression,
  ArrowFunctionExpression,
  TemplateLiteral,
  TemplateElement,
  ConditionalExpression,
  NewExpression,
  SpreadElement,
  // Types
  TypeAnnotation,
  TypeReference,
  UnionType,
  ArrayType,
  FunctionType,
  // Misc
  Parameter,
  // Union aliases
  Statement,
  Expression,
  TypeNode,
  BaseNode,
} from "../ast/index";

// ─── Visitor Interface ────────────────────────────────────────────────────────

/**
 * Each method is optional. Implement only the nodes you care about.
 * R is the return type produced by each visit method (default: void).
 */
export interface Visitor<R = void> {
  // Program
  visitProgram?(node: Program): R;

  // Statements
  visitVariableDeclaration?(node: VariableDeclaration): R;
  visitFunctionDeclaration?(node: FunctionDeclaration): R;
  visitReturnStatement?(node: ReturnStatement): R;
  visitExpressionStatement?(node: ExpressionStatement): R;
  visitBlockStatement?(node: BlockStatement): R;
  visitIfStatement?(node: IfStatement): R;
  visitWhileStatement?(node: WhileStatement): R;
  visitForStatement?(node: ForStatement): R;
  visitForOfStatement?(node: ForOfStatement): R;
  visitClassDeclaration?(node: ClassDeclaration): R;
  visitMethodDefinition?(node: MethodDefinition): R;
  visitImportDeclaration?(node: ImportDeclaration): R;
  visitExportDeclaration?(node: ExportDeclaration): R;
  visitTypeAliasDeclaration?(node: TypeAliasDeclaration): R;

  // Expressions
  visitIdentifier?(node: Identifier): R;
  visitNumericLiteral?(node: NumericLiteral): R;
  visitStringLiteral?(node: StringLiteral): R;
  visitBooleanLiteral?(node: BooleanLiteral): R;
  visitNullLiteral?(node: NullLiteral): R;
  visitUndefinedLiteral?(node: UndefinedLiteral): R;
  visitArrayExpression?(node: ArrayExpression): R;
  visitObjectExpression?(node: ObjectExpression): R;
  visitObjectProperty?(node: ObjectProperty): R;
  visitBinaryExpression?(node: BinaryExpression): R;
  visitUnaryExpression?(node: UnaryExpression): R;
  visitLogicalExpression?(node: LogicalExpression): R;
  visitAssignmentExpression?(node: AssignmentExpression): R;
  visitCallExpression?(node: CallExpression): R;
  visitMemberExpression?(node: MemberExpression): R;
  visitArrowFunctionExpression?(node: ArrowFunctionExpression): R;
  visitTemplateLiteral?(node: TemplateLiteral): R;
  visitTemplateElement?(node: TemplateElement): R;
  visitConditionalExpression?(node: ConditionalExpression): R;
  visitNewExpression?(node: NewExpression): R;
  visitSpreadElement?(node: SpreadElement): R;

  // Types
  visitTypeAnnotation?(node: TypeAnnotation): R;
  visitTypeReference?(node: TypeReference): R;
  visitUnionType?(node: UnionType): R;
  visitArrayType?(node: ArrayType): R;
  visitFunctionType?(node: FunctionType): R;

  // Misc
  visitParameter?(node: Parameter): R;
}

// ─── Walker ───────────────────────────────────────────────────────────────────

/**
 * walk() dispatches a node to the correct visitor method, then recursively
 * walks all children (depth-first). If the visitor returns a value for a node
 * the walk still continues into children — use a custom traverser if you need
 * to prune the tree.
 */
export function walk<R>(node: BaseNode, visitor: Visitor<R>): void {
  dispatch(node, visitor);
}

function dispatch<R>(node: BaseNode, v: Visitor<R>): void {
  switch (node.kind) {
    // ── Program ──────────────────────────────────────────────────────────
    case "Program": {
      const n = node as Program;
      v.visitProgram?.(n);
      for (const stmt of n.body) dispatch(stmt, v);
      break;
    }

    // ── Statements ───────────────────────────────────────────────────────
    case "VariableDeclaration": {
      const n = node as VariableDeclaration;
      v.visitVariableDeclaration?.(n);
      dispatch(n.name, v);
      if (n.typeAnnotation) dispatch(n.typeAnnotation, v);
      if (n.initializer) dispatch(n.initializer, v);
      break;
    }
    case "FunctionDeclaration": {
      const n = node as FunctionDeclaration;
      v.visitFunctionDeclaration?.(n);
      dispatch(n.name, v);
      for (const p of n.params) dispatch(p, v);
      if (n.returnType) dispatch(n.returnType, v);
      dispatch(n.body, v);
      break;
    }
    case "ReturnStatement": {
      const n = node as ReturnStatement;
      v.visitReturnStatement?.(n);
      if (n.value) dispatch(n.value, v);
      break;
    }
    case "ExpressionStatement": {
      const n = node as ExpressionStatement;
      v.visitExpressionStatement?.(n);
      dispatch(n.expression, v);
      break;
    }
    case "BlockStatement": {
      const n = node as BlockStatement;
      v.visitBlockStatement?.(n);
      for (const stmt of n.body) dispatch(stmt, v);
      break;
    }
    case "IfStatement": {
      const n = node as IfStatement;
      v.visitIfStatement?.(n);
      dispatch(n.test, v);
      dispatch(n.consequent, v);
      if (n.alternate) dispatch(n.alternate, v);
      break;
    }
    case "WhileStatement": {
      const n = node as WhileStatement;
      v.visitWhileStatement?.(n);
      dispatch(n.test, v);
      dispatch(n.body, v);
      break;
    }
    case "ForStatement": {
      const n = node as ForStatement;
      v.visitForStatement?.(n);
      if (n.init) dispatch(n.init, v);
      if (n.test) dispatch(n.test, v);
      if (n.update) dispatch(n.update, v);
      dispatch(n.body, v);
      break;
    }
    case "ForOfStatement": {
      const n = node as ForOfStatement;
      v.visitForOfStatement?.(n);
      dispatch(n.left, v);
      dispatch(n.right, v);
      dispatch(n.body, v);
      break;
    }
    case "ClassDeclaration": {
      const n = node as ClassDeclaration;
      v.visitClassDeclaration?.(n);
      dispatch(n.name, v);
      if (n.superClass) dispatch(n.superClass, v);
      for (const method of n.body) dispatch(method, v);
      break;
    }
    case "MethodDefinition": {
      const n = node as MethodDefinition;
      v.visitMethodDefinition?.(n);
      dispatch(n.key, v);
      for (const p of n.params) dispatch(p, v);
      if (n.returnType) dispatch(n.returnType, v);
      dispatch(n.body, v);
      break;
    }
    case "ImportDeclaration": {
      const n = node as ImportDeclaration;
      v.visitImportDeclaration?.(n);
      for (const s of n.specifiers) dispatch(s, v);
      if (n.defaultSpecifier) dispatch(n.defaultSpecifier, v);
      dispatch(n.source, v);
      break;
    }
    case "ExportDeclaration": {
      const n = node as ExportDeclaration;
      v.visitExportDeclaration?.(n);
      dispatch(n.declaration, v);
      break;
    }
    case "TypeAliasDeclaration": {
      const n = node as TypeAliasDeclaration;
      v.visitTypeAliasDeclaration?.(n);
      dispatch(n.name, v);
      for (const tp of n.typeParameters) dispatch(tp, v);
      dispatch(n.definition, v);
      break;
    }

    // ── Expressions ──────────────────────────────────────────────────────
    case "Identifier":
      v.visitIdentifier?.(node as Identifier);
      break;
    case "NumericLiteral":
      v.visitNumericLiteral?.(node as NumericLiteral);
      break;
    case "StringLiteral":
      v.visitStringLiteral?.(node as StringLiteral);
      break;
    case "BooleanLiteral":
      v.visitBooleanLiteral?.(node as BooleanLiteral);
      break;
    case "NullLiteral":
      v.visitNullLiteral?.(node as NullLiteral);
      break;
    case "UndefinedLiteral":
      v.visitUndefinedLiteral?.(node as UndefinedLiteral);
      break;
    case "ArrayExpression": {
      const n = node as ArrayExpression;
      v.visitArrayExpression?.(n);
      for (const el of n.elements) dispatch(el, v);
      break;
    }
    case "ObjectExpression": {
      const n = node as ObjectExpression;
      v.visitObjectExpression?.(n);
      for (const prop of n.properties) dispatch(prop, v);
      break;
    }
    case "ObjectProperty": {
      const n = node as ObjectProperty;
      v.visitObjectProperty?.(n);
      dispatch(n.key, v);
      dispatch(n.value, v);
      break;
    }
    case "BinaryExpression": {
      const n = node as BinaryExpression;
      v.visitBinaryExpression?.(n);
      dispatch(n.left, v);
      dispatch(n.right, v);
      break;
    }
    case "UnaryExpression": {
      const n = node as UnaryExpression;
      v.visitUnaryExpression?.(n);
      dispatch(n.operand, v);
      break;
    }
    case "LogicalExpression": {
      const n = node as LogicalExpression;
      v.visitLogicalExpression?.(n);
      dispatch(n.left, v);
      dispatch(n.right, v);
      break;
    }
    case "AssignmentExpression": {
      const n = node as AssignmentExpression;
      v.visitAssignmentExpression?.(n);
      dispatch(n.left, v);
      dispatch(n.right, v);
      break;
    }
    case "CallExpression": {
      const n = node as CallExpression;
      v.visitCallExpression?.(n);
      dispatch(n.callee, v);
      for (const arg of n.args) dispatch(arg, v);
      for (const t of n.typeArgs) dispatch(t, v);
      break;
    }
    case "MemberExpression": {
      const n = node as MemberExpression;
      v.visitMemberExpression?.(n);
      dispatch(n.object, v);
      dispatch(n.property, v);
      break;
    }
    case "ArrowFunctionExpression": {
      const n = node as ArrowFunctionExpression;
      v.visitArrowFunctionExpression?.(n);
      for (const p of n.params) dispatch(p, v);
      if (n.returnType) dispatch(n.returnType, v);
      dispatch(n.body, v);
      break;
    }
    case "TemplateLiteral": {
      const n = node as TemplateLiteral;
      v.visitTemplateLiteral?.(n);
      for (const q of n.quasis) dispatch(q, v);
      for (const e of n.expressions) dispatch(e, v);
      break;
    }
    case "TemplateElement":
      v.visitTemplateElement?.(node as TemplateElement);
      break;
    case "ConditionalExpression": {
      const n = node as ConditionalExpression;
      v.visitConditionalExpression?.(n);
      dispatch(n.test, v);
      dispatch(n.consequent, v);
      dispatch(n.alternate, v);
      break;
    }
    case "NewExpression": {
      const n = node as NewExpression;
      v.visitNewExpression?.(n);
      dispatch(n.callee, v);
      for (const arg of n.args) dispatch(arg, v);
      break;
    }
    case "SpreadElement": {
      const n = node as SpreadElement;
      v.visitSpreadElement?.(n);
      dispatch(n.argument, v);
      break;
    }

    // ── Types ────────────────────────────────────────────────────────────
    case "TypeAnnotation": {
      const n = node as TypeAnnotation;
      v.visitTypeAnnotation?.(n);
      dispatch(n.typeNode, v);
      break;
    }
    case "TypeReference": {
      const n = node as TypeReference;
      v.visitTypeReference?.(n);
      for (const tp of n.typeParams) dispatch(tp, v);
      break;
    }
    case "UnionType": {
      const n = node as UnionType;
      v.visitUnionType?.(n);
      for (const t of n.types) dispatch(t, v);
      break;
    }
    case "ArrayType": {
      const n = node as ArrayType;
      v.visitArrayType?.(n);
      dispatch(n.elementType, v);
      break;
    }
    case "FunctionType": {
      const n = node as FunctionType;
      v.visitFunctionType?.(n);
      for (const p of n.params) dispatch(p, v);
      dispatch(n.returnType, v);
      break;
    }

    // ── Misc ─────────────────────────────────────────────────────────────
    case "Parameter": {
      const n = node as Parameter;
      v.visitParameter?.(n);
      dispatch(n.name, v);
      if (n.typeAnnotation) dispatch(n.typeAnnotation, v);
      if (n.defaultValue) dispatch(n.defaultValue, v);
      break;
    }
  }
}

// ─── Transformer ─────────────────────────────────────────────────────────────

/**
 * A transformer is like a visitor but each method returns a (possibly new)
 * node, allowing you to build a new tree from an existing one.
 * Unimplemented methods return the original node unchanged.
 */
export interface Transformer {
  transformProgram?(node: Program): Program;

  transformVariableDeclaration?(node: VariableDeclaration): Statement;
  transformFunctionDeclaration?(node: FunctionDeclaration): Statement;
  transformReturnStatement?(node: ReturnStatement): Statement;
  transformExpressionStatement?(node: ExpressionStatement): Statement;
  transformBlockStatement?(node: BlockStatement): BlockStatement;
  transformIfStatement?(node: IfStatement): Statement;
  transformWhileStatement?(node: WhileStatement): Statement;
  transformForStatement?(node: ForStatement): Statement;
  transformForOfStatement?(node: ForOfStatement): Statement;
  transformClassDeclaration?(node: ClassDeclaration): Statement;
  transformImportDeclaration?(node: ImportDeclaration): Statement;
  transformExportDeclaration?(node: ExportDeclaration): Statement;
  transformTypeAliasDeclaration?(node: TypeAliasDeclaration): Statement;

  transformIdentifier?(node: Identifier): Identifier;
  transformNumericLiteral?(node: NumericLiteral): Expression;
  transformStringLiteral?(node: StringLiteral): Expression;
  transformBooleanLiteral?(node: BooleanLiteral): Expression;
  transformNullLiteral?(node: NullLiteral): Expression;
  transformUndefinedLiteral?(node: UndefinedLiteral): Expression;
  transformArrayExpression?(node: ArrayExpression): Expression;
  transformObjectExpression?(node: ObjectExpression): Expression;
  transformBinaryExpression?(node: BinaryExpression): Expression;
  transformUnaryExpression?(node: UnaryExpression): Expression;
  transformLogicalExpression?(node: LogicalExpression): Expression;
  transformAssignmentExpression?(node: AssignmentExpression): Expression;
  transformCallExpression?(node: CallExpression): Expression;
  transformMemberExpression?(node: MemberExpression): Expression;
  transformArrowFunctionExpression?(node: ArrowFunctionExpression): Expression;
  transformTemplateLiteral?(node: TemplateLiteral): Expression;
  transformConditionalExpression?(node: ConditionalExpression): Expression;
  transformNewExpression?(node: NewExpression): Expression;
  transformSpreadElement?(node: SpreadElement): SpreadElement;

  transformTypeAnnotation?(node: TypeAnnotation): TypeAnnotation;
  transformTypeReference?(node: TypeReference): TypeNode;
  transformUnionType?(node: UnionType): TypeNode;
  transformArrayType?(node: ArrayType): TypeNode;
  transformFunctionType?(node: FunctionType): TypeNode;

  transformParameter?(node: Parameter): Parameter;
}

/**
 * transform() applies a Transformer to produce a new AST.
 * Nodes without a transform method are returned as-is.
 */
export function transform(node: Program, transformer: Transformer): Program {
  return transformNode(node, transformer) as Program;
}

function transformNode(node: BaseNode, t: Transformer): BaseNode {
  switch (node.kind) {
    case "Program": {
      const n = node as Program;
      const updated: Program = {
        ...n,
        body: n.body.map((s) => transformNode(s, t) as Statement),
      };
      return t.transformProgram?.(updated) ?? updated;
    }
    case "VariableDeclaration": {
      const n = node as VariableDeclaration;
      const updated: VariableDeclaration = {
        ...n,
        name: transformNode(n.name, t) as Identifier,
        typeAnnotation: n.typeAnnotation
          ? (transformNode(n.typeAnnotation, t) as TypeAnnotation)
          : null,
        initializer: n.initializer
          ? (transformNode(n.initializer, t) as Expression)
          : null,
      };
      return t.transformVariableDeclaration?.(updated) ?? updated;
    }
    case "FunctionDeclaration": {
      const n = node as FunctionDeclaration;
      const updated: FunctionDeclaration = {
        ...n,
        name: transformNode(n.name, t) as Identifier,
        params: n.params.map((p) => transformNode(p, t) as Parameter),
        returnType: n.returnType
          ? (transformNode(n.returnType, t) as TypeAnnotation)
          : null,
        body: transformNode(n.body, t) as BlockStatement,
      };
      return t.transformFunctionDeclaration?.(updated) ?? updated;
    }
    case "ReturnStatement": {
      const n = node as ReturnStatement;
      const updated: ReturnStatement = {
        ...n,
        value: n.value ? (transformNode(n.value, t) as Expression) : null,
      };
      return t.transformReturnStatement?.(updated) ?? updated;
    }
    case "ExpressionStatement": {
      const n = node as ExpressionStatement;
      const updated: ExpressionStatement = {
        ...n,
        expression: transformNode(n.expression, t) as Expression,
      };
      return t.transformExpressionStatement?.(updated) ?? updated;
    }
    case "BlockStatement": {
      const n = node as BlockStatement;
      const updated: BlockStatement = {
        ...n,
        body: n.body.map((s) => transformNode(s, t) as Statement),
      };
      return t.transformBlockStatement?.(updated) ?? updated;
    }
    case "IfStatement": {
      const n = node as IfStatement;
      const updated: IfStatement = {
        ...n,
        test: transformNode(n.test, t) as Expression,
        consequent: transformNode(n.consequent, t) as BlockStatement,
        alternate: n.alternate
          ? (transformNode(n.alternate, t) as IfStatement | BlockStatement)
          : null,
      };
      return t.transformIfStatement?.(updated) ?? updated;
    }
    case "WhileStatement": {
      const n = node as WhileStatement;
      const updated: WhileStatement = {
        ...n,
        test: transformNode(n.test, t) as Expression,
        body: transformNode(n.body, t) as BlockStatement,
      };
      return t.transformWhileStatement?.(updated) ?? updated;
    }
    case "ForStatement": {
      const n = node as ForStatement;
      const updated: ForStatement = {
        ...n,
        init: n.init ? (transformNode(n.init, t) as VariableDeclaration | AssignmentExpression) : null,
        test: n.test ? (transformNode(n.test, t) as Expression) : null,
        update: n.update ? (transformNode(n.update, t) as Expression) : null,
        body: transformNode(n.body, t) as BlockStatement,
      };
      return t.transformForStatement?.(updated) ?? updated;
    }
    case "ForOfStatement": {
      const n = node as ForOfStatement;
      const updated: ForOfStatement = {
        ...n,
        left: transformNode(n.left, t) as Identifier | ArrayExpression,
        right: transformNode(n.right, t) as Expression,
        body: transformNode(n.body, t) as BlockStatement,
      };
      return t.transformForOfStatement?.(updated) ?? updated;
    }
    case "ClassDeclaration": {
      const n = node as ClassDeclaration;
      const updated: ClassDeclaration = {
        ...n,
        name: transformNode(n.name, t) as Identifier,
        superClass: n.superClass
          ? (transformNode(n.superClass, t) as Identifier)
          : null,
        body: n.body.map((m) => transformNode(m, t) as MethodDefinition),
      };
      return t.transformClassDeclaration?.(updated) ?? updated;
    }
    case "ImportDeclaration":
      return t.transformImportDeclaration?.(node as ImportDeclaration) ?? node;
    case "ExportDeclaration": {
      const n = node as ExportDeclaration;
      const updated: ExportDeclaration = {
        ...n,
        declaration: transformNode(n.declaration, t) as
          | VariableDeclaration
          | FunctionDeclaration
          | ClassDeclaration,
      };
      return t.transformExportDeclaration?.(updated) ?? updated;
    }
    case "TypeAliasDeclaration":
      return t.transformTypeAliasDeclaration?.(node as TypeAliasDeclaration) ?? node;

    case "Identifier":
      return t.transformIdentifier?.(node as Identifier) ?? node;
    case "NumericLiteral":
      return t.transformNumericLiteral?.(node as NumericLiteral) ?? node;
    case "StringLiteral":
      return t.transformStringLiteral?.(node as StringLiteral) ?? node;
    case "BooleanLiteral":
      return t.transformBooleanLiteral?.(node as BooleanLiteral) ?? node;
    case "NullLiteral":
      return t.transformNullLiteral?.(node as NullLiteral) ?? node;
    case "UndefinedLiteral":
      return t.transformUndefinedLiteral?.(node as UndefinedLiteral) ?? node;
    case "ArrayExpression": {
      const n = node as ArrayExpression;
      const updated: ArrayExpression = {
        ...n,
        elements: n.elements.map((el) => transformNode(el, t) as Expression | SpreadElement),
      };
      return t.transformArrayExpression?.(updated) ?? updated;
    }
    case "ObjectExpression": {
      const n = node as ObjectExpression;
      const updated: ObjectExpression = {
        ...n,
        properties: n.properties.map((p) => ({
          ...(p as ObjectProperty),
          key: transformNode((p as ObjectProperty).key, t) as Identifier | StringLiteral,
          value: transformNode((p as ObjectProperty).value, t) as Expression,
        })),
      };
      return t.transformObjectExpression?.(updated) ?? updated;
    }
    case "BinaryExpression": {
      const n = node as BinaryExpression;
      const updated: BinaryExpression = {
        ...n,
        left: transformNode(n.left, t) as Expression,
        right: transformNode(n.right, t) as Expression,
      };
      return t.transformBinaryExpression?.(updated) ?? updated;
    }
    case "UnaryExpression": {
      const n = node as UnaryExpression;
      const updated: UnaryExpression = {
        ...n,
        operand: transformNode(n.operand, t) as Expression,
      };
      return t.transformUnaryExpression?.(updated) ?? updated;
    }
    case "LogicalExpression": {
      const n = node as LogicalExpression;
      const updated: LogicalExpression = {
        ...n,
        left: transformNode(n.left, t) as Expression,
        right: transformNode(n.right, t) as Expression,
      };
      return t.transformLogicalExpression?.(updated) ?? updated;
    }
    case "AssignmentExpression": {
      const n = node as AssignmentExpression;
      const updated: AssignmentExpression = {
        ...n,
        left: transformNode(n.left, t) as Identifier | MemberExpression,
        right: transformNode(n.right, t) as Expression,
      };
      return t.transformAssignmentExpression?.(updated) ?? updated;
    }
    case "CallExpression": {
      const n = node as CallExpression;
      const updated: CallExpression = {
        ...n,
        callee: transformNode(n.callee, t) as Expression,
        args: n.args.map((a) => transformNode(a, t) as Expression | SpreadElement),
        typeArgs: n.typeArgs.map((ta) => transformNode(ta, t) as TypeNode),
      };
      return t.transformCallExpression?.(updated) ?? updated;
    }
    case "MemberExpression": {
      const n = node as MemberExpression;
      const updated: MemberExpression = {
        ...n,
        object: transformNode(n.object, t) as Expression,
        property: transformNode(n.property, t) as Expression,
      };
      return t.transformMemberExpression?.(updated) ?? updated;
    }
    case "ArrowFunctionExpression": {
      const n = node as ArrowFunctionExpression;
      const updated: ArrowFunctionExpression = {
        ...n,
        params: n.params.map((p) => transformNode(p, t) as Parameter),
        returnType: n.returnType
          ? (transformNode(n.returnType, t) as TypeAnnotation)
          : null,
        body: transformNode(n.body, t) as Expression | BlockStatement,
      };
      return t.transformArrowFunctionExpression?.(updated) ?? updated;
    }
    case "TemplateLiteral": {
      const n = node as TemplateLiteral;
      const updated: TemplateLiteral = {
        ...n,
        expressions: n.expressions.map((e) => transformNode(e, t) as Expression),
      };
      return t.transformTemplateLiteral?.(updated) ?? updated;
    }
    case "ConditionalExpression": {
      const n = node as ConditionalExpression;
      const updated: ConditionalExpression = {
        ...n,
        test: transformNode(n.test, t) as Expression,
        consequent: transformNode(n.consequent, t) as Expression,
        alternate: transformNode(n.alternate, t) as Expression,
      };
      return t.transformConditionalExpression?.(updated) ?? updated;
    }
    case "NewExpression": {
      const n = node as NewExpression;
      const updated: NewExpression = {
        ...n,
        callee: transformNode(n.callee, t) as Identifier | MemberExpression,
        args: n.args.map((a) => transformNode(a, t) as Expression | SpreadElement),
      };
      return t.transformNewExpression?.(updated) ?? updated;
    }
    case "SpreadElement": {
      const n = node as SpreadElement;
      const updated: SpreadElement = {
        ...n,
        argument: transformNode(n.argument, t) as Expression,
      };
      return t.transformSpreadElement?.(updated) ?? updated;
    }
    case "TypeAnnotation": {
      const n = node as TypeAnnotation;
      const updated: TypeAnnotation = {
        ...n,
        typeNode: transformNode(n.typeNode, t) as TypeNode,
      };
      return t.transformTypeAnnotation?.(updated) ?? updated;
    }
    case "TypeReference": {
      const n = node as TypeReference;
      const updated: TypeReference = {
        ...n,
        typeParams: n.typeParams.map((tp) => transformNode(tp, t) as TypeNode),
      };
      return t.transformTypeReference?.(updated) ?? updated;
    }
    case "UnionType": {
      const n = node as UnionType;
      const updated: UnionType = {
        ...n,
        types: n.types.map((tp) => transformNode(tp, t) as TypeNode),
      };
      return t.transformUnionType?.(updated) ?? updated;
    }
    case "ArrayType": {
      const n = node as ArrayType;
      const updated: ArrayType = {
        ...n,
        elementType: transformNode(n.elementType, t) as TypeNode,
      };
      return t.transformArrayType?.(updated) ?? updated;
    }
    case "FunctionType": {
      const n = node as FunctionType;
      const updated: FunctionType = {
        ...n,
        params: n.params.map((p) => transformNode(p, t) as Parameter),
        returnType: transformNode(n.returnType, t) as TypeNode,
      };
      return t.transformFunctionType?.(updated) ?? updated;
    }
    case "Parameter": {
      const n = node as Parameter;
      const updated: Parameter = {
        ...n,
        name: transformNode(n.name, t) as Identifier,
        typeAnnotation: n.typeAnnotation
          ? (transformNode(n.typeAnnotation, t) as TypeAnnotation)
          : null,
        defaultValue: n.defaultValue
          ? (transformNode(n.defaultValue, t) as Expression)
          : null,
      };
      return t.transformParameter?.(updated) ?? updated;
    }
    default:
      return node;
  }
}
