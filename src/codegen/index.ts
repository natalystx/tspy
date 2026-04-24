import type {
  Program,
  Statement,
  Expression,
  VariableDeclaration,
  FunctionDeclaration,
  ReturnStatement,
  ExpressionStatement,
  BlockStatement,
  IfStatement,
  WhileStatement,
  DoWhileStatement,
  ForStatement,
  ForOfStatement,
  ForInStatement,
  ClassDeclaration,
  MethodDefinition,
  ClassProperty,
  ImportDeclaration,
  ExportDeclaration,
  TypeAliasDeclaration,
  InterfaceDeclaration,
  EnumDeclaration,
  TryStatement,
  CatchClause,
  ThrowStatement,
  SwitchStatement,
  SwitchCase,
  BreakStatement,
  ContinueStatement,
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
  FunctionExpression,
  TemplateLiteral,
  ConditionalExpression,
  NewExpression,
  UpdateExpression,
  ThisExpression,
  SpreadElement,
  AwaitExpression,
  TypeAnnotation,
  TypeReference,
  UnionType,
  ArrayType,
  Parameter,
  TypeNode,
} from "../ast/index";

const TS_TYPE_TO_PYTHON: Record<string, string> = {
  number: "int",
  string: "str",
  boolean: "bool",
  void: "None",
  any: "Any",
  never: "NoReturn",
  unknown: "Any",
  object: "dict",
  symbol: "Any",
  bigint: "int",
  undefined: "None",
  null: "None",
  true: "bool",
  false: "bool",
  float: "float",
  double: "float",
  List: "list",
  Map: "dict",
  Set: "set",
  Promise: "Coroutine",
  Record: "dict",
  Array: "list",
  Tuple: "tuple",
  Optional: "Optional",
  Callable: "Callable",
};

const ARRAY_METHOD_MAP: Record<string, string> = {
  push: "append",
  pop: "pop",
  shift: "pop",
  unshift: "insert",
  join: "join_reversed",
  slice: "slice_reversed",
  indexOf: "index",
  includes: "in_check",
  splice: "splice_special",
};

const STRING_METHOD_MAP: Record<string, string> = {
  toUpperCase: "upper",
  toLowerCase: "lower",
  trim: "strip",
  trimStart: "lstrip",
  trimEnd: "rstrip",
  split: "split",
  includes: "in_check",
  startsWith: "startswith",
  endsWith: "endswith",
  replace: "replace",
  repeat: "repeat_special",
  padStart: "rjust",
  padEnd: "ljust",
  charAt: "charAt_special",
  substring: "slice_special",
  match: "regex_special",
};

export class CodeGenerator {
  private indent: number = 0;
  private output: string = "";
  private imports: Set<string> = new Set();
  private needsSys: boolean = false;
  private needsFunctools: boolean = false;
  private needsJson: boolean = false;
  private needsRe: boolean = false;
  private needsTyping: Set<string> = new Set();
  private needsEnum: boolean = false;
  private needsAuto: boolean = false;
  private lambdaCounter: number = 0;
  private helperFunctions: Set<string> = new Set();

  generate(program: Program): string {
    this.output = "";
    this.indent = 0;
    this.imports = new Set();
    this.needsSys = false;
    this.needsFunctools = false;
    this.needsJson = false;
    this.needsRe = false;
    this.needsTyping = new Set();
    this.needsEnum = false;
    this.needsAuto = false;
    this.lambdaCounter = 0;
    this.helperFunctions = new Set();

    for (const stmt of program.body) {
      this.genStatement(stmt);
    }

    let header = "";
    const importLines: string[] = [];

    if (this.needsTyping.size > 0) {
      const items = [...this.needsTyping].sort();
      importLines.push(`from typing import ${items.join(", ")}`);
    }
    if (this.needsEnum) {
      const enumItems: string[] = ["Enum"];
      if (this.needsAuto) enumItems.push("auto");
      importLines.push(`from enum import ${enumItems.join(", ")}`);
    }
    if (this.needsSys && !this.imports.has("import sys")) {
      importLines.push("import sys");
    }
    if (this.needsFunctools && !this.imports.has("import functools")) {
      importLines.push("import functools");
    }
    if (this.needsJson && !this.imports.has("import json")) {
      importLines.push("import json");
    }
    if (this.needsRe && !this.imports.has("import re")) {
      importLines.push("import re");
    }

    for (const imp of this.imports) {
      if (!importLines.includes(imp)) {
        importLines.push(imp);
      }
    }

    for (const helper of this.helperFunctions) {
      importLines.push("");
      importLines.push(helper);
    }

    if (importLines.length > 0) {
      header = importLines.join("\n") + "\n\n";
    }

    return header + this.output;
  }

  private emit(text: string): void {
    this.output += text;
  }

  private emitLine(text: string = ""): void {
    this.output += "    ".repeat(this.indent) + text + "\n";
  }

  private genStatement(stmt: Statement): void {
    switch (stmt.kind) {
      case "VariableDeclaration":
        this.genVariableDeclaration(stmt);
        break;
      case "FunctionDeclaration":
        this.genFunctionDeclaration(stmt);
        break;
      case "ReturnStatement":
        this.genReturnStatement(stmt);
        break;
      case "ExpressionStatement":
        this.genExpressionStatement(stmt);
        break;
      case "BlockStatement":
        this.genBlockStatement(stmt);
        break;
      case "IfStatement":
        this.genIfStatement(stmt);
        break;
      case "WhileStatement":
        this.genWhileStatement(stmt);
        break;
      case "DoWhileStatement":
        this.genDoWhileStatement(stmt);
        break;
      case "ForStatement":
        this.genForStatement(stmt);
        break;
      case "ForOfStatement":
        this.genForOfStatement(stmt);
        break;
      case "ForInStatement":
        this.genForInStatement(stmt);
        break;
      case "ClassDeclaration":
        this.genClassDeclaration(stmt);
        break;
      case "ImportDeclaration":
        this.genImportDeclaration(stmt);
        break;
      case "ExportDeclaration":
        this.genExportDeclaration(stmt);
        break;
      case "TypeAliasDeclaration":
        break;
      case "InterfaceDeclaration":
        break;
      case "EnumDeclaration":
        this.genEnumDeclaration(stmt);
        break;
      case "TryStatement":
        this.genTryStatement(stmt);
        break;
      case "ThrowStatement":
        this.genThrowStatement(stmt);
        break;
      case "SwitchStatement":
        this.genSwitchStatement(stmt);
        break;
      case "BreakStatement":
        this.emitLine("break");
        break;
      case "ContinueStatement":
        this.emitLine("continue");
        break;
    }
  }

  private genVariableDeclaration(stmt: VariableDeclaration): void {
    const name = stmt.name.name;
    if (stmt.initializer) {
      const value = this.genExpression(stmt.initializer);
      let typeHint = "";
      if (stmt.typeAnnotation) {
        typeHint = `: ${this.genType(stmt.typeAnnotation)}`;
      }
      this.emitLine(`${name}${typeHint} = ${value}`);
    } else {
      let typeHint = "";
      if (stmt.typeAnnotation) {
        typeHint = `: ${this.genType(stmt.typeAnnotation)}`;
      }
      this.emitLine(`${name}${typeHint} = None`);
    }
  }

  private genFunctionDeclaration(stmt: FunctionDeclaration): void {
    const name = stmt.name.name;
    const params = this.genParams(stmt.params);
    const prefix = stmt.isAsync ? "async " : "";
    let returnType = "";
    if (stmt.returnType) {
      returnType = ` -> ${this.genType(stmt.returnType)}`;
    }
    this.emitLine(`${prefix}def ${name}(${params})${returnType}:`);
    this.indent++;
    this.genBlockBody(stmt.body);
    this.indent--;
    this.emitLine();
  }

  private genReturnStatement(stmt: ReturnStatement): void {
    if (stmt.value) {
      this.emitLine(`return ${this.genExpression(stmt.value)}`);
    } else {
      this.emitLine("return");
    }
  }

  private genExpressionStatement(stmt: ExpressionStatement): void {
    const expr = stmt.expression;
    this.emitLine(this.genExpression(expr));
  }

  private genBlockStatement(stmt: BlockStatement): void {
    this.genBlockBody(stmt);
  }

  private genBlockBody(block: BlockStatement): void {
    if (block.body.length === 0) {
      this.emitLine("pass");
    } else {
      for (const stmt of block.body) {
        this.genStatement(stmt);
      }
    }
  }

  private genIfStatement(stmt: IfStatement): void {
    const test = this.genExpression(stmt.test);
    this.emitLine(`if ${test}:`);
    this.indent++;
    this.genBlockBody(stmt.consequent);
    this.indent--;
    if (stmt.alternate) {
      if (stmt.alternate.kind === "IfStatement") {
        const elseIf = stmt.alternate;
        const elseTest = this.genExpression(elseIf.test);
        this.emitLine(`elif ${elseTest}:`);
        this.indent++;
        this.genBlockBody(elseIf.consequent);
        this.indent--;
        if (elseIf.alternate) {
          this.emitLine("else:");
          this.indent++;
          if (elseIf.alternate.kind === "BlockStatement") {
            this.genBlockBody(elseIf.alternate);
          } else if (elseIf.alternate.kind === "IfStatement") {
            this.genIfStatementChain(elseIf.alternate);
          }
          this.indent--;
        }
      } else {
        this.emitLine("else:");
        this.indent++;
        this.genBlockBody(stmt.alternate);
        this.indent--;
      }
    }
  }

  private genIfStatementChain(stmt: IfStatement): void {
    const test = this.genExpression(stmt.test);
    this.emitLine(`elif ${test}:`);
    this.indent++;
    this.genBlockBody(stmt.consequent);
    this.indent--;
    if (stmt.alternate) {
      if (stmt.alternate.kind === "IfStatement") {
        this.genIfStatementChain(stmt.alternate);
      } else {
        this.emitLine("else:");
        this.indent++;
        this.genBlockBody(stmt.alternate);
        this.indent--;
      }
    }
  }

  private genWhileStatement(stmt: WhileStatement): void {
    this.emitLine(`while ${this.genExpression(stmt.test)}:`);
    this.indent++;
    this.genBlockBody(stmt.body);
    this.indent--;
    this.emitLine();
  }

  private genDoWhileStatement(stmt: DoWhileStatement): void {
    this.emitLine("while True:");
    this.indent++;
    this.genBlockBody(stmt.body);
    this.emitLine(`if not (${this.genExpression(stmt.test)}):`);
    this.indent++;
    this.emitLine("break");
    this.indent--;
    this.indent--;
    this.emitLine();
  }

  private genForStatement(stmt: ForStatement): void {
    if (stmt.init && stmt.init.kind === "VariableDeclaration") {
      const varName = stmt.init.name.name;
      const initVal = stmt.init.initializer ? this.genExpression(stmt.init.initializer) : "0";

      if (
        stmt.test &&
        stmt.test.kind === "BinaryExpression" &&
        (stmt.test.operator === "<" || stmt.test.operator === "<=") &&
        stmt.test.left.kind === "Identifier" &&
        (stmt.test.left as Identifier).name === varName &&
        stmt.update
      ) {
        const endExpr = this.genExpression(stmt.test.right);
        const endOffset = stmt.test.operator === "<" ? "" : "+1";
        this.emitLine(`for ${varName} in range(${initVal}, ${endExpr}${endOffset}):`);
        this.indent++;
        this.genBlockBody(stmt.body);
        this.indent--;
        this.emitLine();
        return;
      }
    }

    if (stmt.init) {
      if (stmt.init.kind === "VariableDeclaration") {
        this.genVariableDeclaration(stmt.init);
      } else {
        this.emitLine(this.genExpression(stmt.init));
      }
    }

    const condVar = `_cond_${this.lambdaCounter++}`;
    if (stmt.init && stmt.init.kind === "VariableDeclaration") {
      const varName = stmt.init.name.name;
      this.emitLine(`while ${stmt.test ? this.genExpression(stmt.test) : "True"}:`);
    } else {
      this.emitLine(`while ${stmt.test ? this.genExpression(stmt.test) : "True"}:`);
    }

    this.indent++;
    this.genBlockBody(stmt.body);
    if (stmt.update) {
      this.emitLine(this.genExpression(stmt.update));
    }
    this.indent--;
    this.emitLine();
  }

  private genForOfStatement(stmt: ForOfStatement): void {
    const iterable = this.genExpression(stmt.right);
    if (stmt.left.kind === "Identifier") {
      this.emitLine(`for ${stmt.left.name} in ${iterable}:`);
    } else if (stmt.left.kind === "ArrayExpression") {
      const vars = stmt.left.elements
        .map((el) => {
          if (el.kind === "Identifier") return el.name;
          return "_";
        })
        .join(", ");
      this.emitLine(`for ${vars} in ${iterable}:`);
    }
    this.indent++;
    this.genBlockBody(stmt.body);
    this.indent--;
    this.emitLine();
  }

  private genForInStatement(stmt: ForInStatement): void {
    const iterable = this.genExpression(stmt.right);
    this.emitLine(`for ${stmt.left.name} in ${iterable}:`);
    this.indent++;
    this.genBlockBody(stmt.body);
    this.indent--;
    this.emitLine();
  }

  private genClassDeclaration(stmt: ClassDeclaration): void {
    const name = stmt.name.name;
    let header = `class ${name}`;
    if (stmt.superClass) {
      header += `(${this.genExpression(stmt.superClass)})`;
    }
    header += ":";
    this.emitLine(header);
    this.indent++;

    const hasInit = stmt.body.some(
      (m) => m.kind === "MethodDefinition" && m.kind_type === "constructor"
    );
    if (!hasInit && stmt.body.length === 0) {
      this.emitLine("pass");
    } else if (!hasInit) {
      this.emitLine("def __init__(self):");
      this.indent++;
      this.emitLine("pass");
      this.indent--;
    }

    for (const member of stmt.body) {
      if (member.kind === "ClassProperty") {
        this.genClassProperty(member, hasInit);
      } else {
        this.genMethodDefinition(member);
      }
    }

    this.indent--;
    this.emitLine();
  }

  private genMethodDefinition(method: MethodDefinition): void {
    if (method.kind_type === "constructor") {
      const params = this.genParams(method.params, true);
      const paramStr = params.length > 0 ? `self, ${params}` : "self";
      this.emitLine(`def __init__(${paramStr}):`);
      this.indent++;
      this.genBlockBody(method.body);
      this.indent--;
    } else if (method.kind_type === "get") {
      this.emitLine("@property");
      const params = this.genParams(method.params, true);
      let returnType = "";
      if (method.returnType) {
        returnType = ` -> ${this.genType(method.returnType)}`;
      }
      const paramStr = params.length > 0 ? `self, ${params}` : "self";
      this.emitLine(`def ${method.key.name}(${paramStr})${returnType}:`);
      this.indent++;
      this.genBlockBody(method.body);
      this.indent--;
    } else if (method.kind_type === "set") {
      this.emitLine(`@${method.key.name}.setter`);
      const params = this.genParams(method.params, true);
      const paramStr = params.length > 0 ? `self, ${params}` : "self";
      this.emitLine(`def ${method.key.name}(${paramStr}):`);
      this.indent++;
      this.genBlockBody(method.body);
      this.indent--;
    } else {
      const prefix = method.isAsync ? "async " : "";
      let returnType = "";
      if (method.returnType) {
        returnType = ` -> ${this.genType(method.returnType)}`;
      }
      if (method.isStatic) {
        const params = this.genParams(method.params, false);
        this.emitLine("@staticmethod");
        this.emitLine(`${prefix}def ${method.key.name}(${params})${returnType}:`);
      } else {
        const params = this.genParams(method.params, true);
        const paramStr = params.length > 0 ? `self, ${params}` : "self";
        this.emitLine(`${prefix}def ${method.key.name}(${paramStr})${returnType}:`);
      }
      this.indent++;
      this.genBlockBody(method.body);
      this.indent--;
    }
    this.emitLine();
  }

  private genClassProperty(prop: ClassProperty, hasInit: boolean): void {
    // Class properties with initializers are set in __init__ or as class vars
    if (prop.initializer) {
      if (prop.isStatic) {
        const value = this.genExpression(prop.initializer);
        this.emitLine(`${prop.key.name} = ${value}`);
      } else {
        // Instance properties are documented but __init__ handles them
        // We output them as comments since Python uses __init__ for instance vars
      }
    }
  }

  private genImportDeclaration(stmt: ImportDeclaration): void {
    const source = stmt.source.value;
    const isPyLib = !source.startsWith(".") && !source.startsWith("/");
    const pyModule = isPyLib ? source : source.replace(/\.(ts|tsx|tspy)$/u, "");

    if (stmt.namespaceSpecifier) {
      const alias = stmt.namespaceSpecifier.name;
      if (alias === pyModule) {
        this.imports.add(`import ${pyModule}`);
      } else {
        this.imports.add(`import ${pyModule} as ${alias}`);
      }
    } else if (stmt.defaultSpecifier && stmt.specifiers.length === 0) {
      const name = stmt.defaultSpecifier.name;
      if (name === pyModule) {
        this.imports.add(`import ${pyModule}`);
      } else {
        this.imports.add(`from ${pyModule} import ${name}`);
      }
    }

    if (stmt.specifiers.length > 0) {
      const names = stmt.specifiers.map((s) => s.name).join(", ");
      this.imports.add(`from ${pyModule} import ${names}`);
    }
  }

  private genExportDeclaration(stmt: ExportDeclaration): void {
    this.genStatement(stmt.declaration);
  }

  private genEnumDeclaration(stmt: EnumDeclaration): void {
    this.needsEnum = true;
    const name = stmt.name.name;
    const hasAutoValue = stmt.members.some((m) => !m.value);
    if (hasAutoValue) {
      this.needsAuto = true;
    }
    this.emitLine(`class ${name}(Enum):`);
    this.indent++;
    if (stmt.members.length === 0) {
      this.emitLine("pass");
    }
    for (const member of stmt.members) {
      if (member.value) {
        this.emitLine(`${member.name.name} = ${this.genExpression(member.value)}`);
      } else {
        this.emitLine(`${member.name.name} = auto()`);
      }
    }
    this.indent--;
    this.emitLine();
  }

  private genTryStatement(stmt: TryStatement): void {
    this.emitLine("try:");
    this.indent++;
    this.genBlockBody(stmt.block);
    this.indent--;

    if (stmt.handler) {
      if (stmt.handler.param) {
        this.emitLine(`except Exception as ${stmt.handler.param.name}:`);
      } else {
        this.emitLine("except Exception:");
      }
      this.indent++;
      this.genBlockBody(stmt.handler.body);
      this.indent--;
    }

    if (stmt.finalizer) {
      this.emitLine("finally:");
      this.indent++;
      this.genBlockBody(stmt.finalizer);
      this.indent--;
    }

    this.emitLine();
  }

  private genThrowStatement(stmt: ThrowStatement): void {
    const val = this.genExpression(stmt.value);
    if (
      stmt.value.kind === "NewExpression" ||
      (stmt.value.kind === "CallExpression")
    ) {
      this.emitLine(`raise ${val}`);
    } else {
      this.emitLine(`raise ${val}`);
    }
  }

  private genSwitchStatement(stmt: SwitchStatement): void {
    const discVar = `_switch_val_${this.lambdaCounter++}`;
    this.emitLine(`${discVar} = ${this.genExpression(stmt.discriminant)}`);

    const groups: { tests: Expression[]; consequent: Statement[]; isDefault: boolean }[] = [];
    let currentGroup: { tests: Expression[]; consequent: Statement[]; isDefault: boolean } = { tests: [], consequent: [], isDefault: false };
    let hasDefault = false;
    let defaultBody: Statement[] = [];

    for (const c of stmt.cases) {
      if (c.test === null) {
        hasDefault = true;
        defaultBody = c.consequent.filter((s) => s.kind !== "BreakStatement");
        continue;
      }
      currentGroup.tests.push(c.test);
      const filteredConsequent = c.consequent.filter(
        (s) => s.kind !== "BreakStatement"
      );
      if (filteredConsequent.length > 0) {
        currentGroup.consequent = filteredConsequent;
        groups.push(currentGroup);
        currentGroup = { tests: [], consequent: [], isDefault: false };
      }
    }
    if (currentGroup.tests.length > 0 && currentGroup.consequent.length === 0 && groups.length > 0) {
      groups[groups.length - 1]!.tests.push(...currentGroup.tests);
    }

    for (let i = 0; i < groups.length; i++) {
      const group = groups[i]!;
      const conditions = group.tests.map((t) => `${discVar} == ${this.genExpression(t)}`).join(" or ");
      const keyword = i === 0 ? "if" : "elif";
      this.emitLine(`${keyword} ${conditions}:`);
      this.indent++;
      for (const s of group.consequent) {
        if (s.kind === "BreakStatement") continue;
        this.genStatement(s);
      }
      this.indent--;
    }

    if (hasDefault) {
      this.emitLine("else:");
      this.indent++;
      if (defaultBody.length === 0) {
        this.emitLine("pass");
      } else {
        for (const s of defaultBody) {
          if (s.kind === "BreakStatement") continue;
          this.genStatement(s);
        }
      }
      this.indent--;
    }
    this.emitLine();
  }

  private genExpression(expr: Expression): string {
    switch (expr.kind) {
      case "Identifier":
        return this.genIdentifier(expr);
      case "NumericLiteral":
        return this.genNumericLiteral(expr);
      case "StringLiteral":
        return this.genStringLiteral(expr);
      case "BooleanLiteral":
        return expr.value ? "True" : "False";
      case "NullLiteral":
        return "None";
      case "UndefinedLiteral":
        return "None";
      case "ArrayExpression":
        return this.genArrayExpression(expr);
      case "ObjectExpression":
        return this.genObjectExpression(expr);
      case "BinaryExpression":
        return this.genBinaryExpression(expr);
      case "UnaryExpression":
        return this.genUnaryExpression(expr);
      case "LogicalExpression":
        return this.genLogicalExpression(expr);
      case "AssignmentExpression":
        return this.genAssignmentExpression(expr);
      case "CallExpression":
        return this.genCallExpression(expr);
      case "MemberExpression":
        return this.genMemberExpression(expr);
      case "ArrowFunctionExpression":
        return this.genArrowFunctionExpression(expr);
      case "FunctionExpression":
        return this.genFunctionExpression(expr);
      case "TemplateLiteral":
        return this.genTemplateLiteral(expr);
      case "ConditionalExpression":
        return this.genConditionalExpression(expr);
      case "NewExpression":
        return this.genNewExpression(expr);
      case "UpdateExpression":
        return this.genUpdateExpression(expr);
      case "ThisExpression":
        return "self";
      case "SpreadElement":
        return `*${this.genExpression(expr.argument)}`;
      case "AwaitExpression":
        return `await ${this.genExpression(expr.argument)}`;
      default:
        return "None";
    }
  }

  private genIdentifier(expr: Identifier): string {
    return expr.name;
  }

  private genNumericLiteral(expr: NumericLiteral): string {
    return String(expr.value);
  }

  private genStringLiteral(expr: StringLiteral): string {
    const escaped = expr.value
      .replace(/\\/gu, "\\\\")
      .replace(/"/gu, '\\"')
      .replace(/\n/gu, "\\n")
      .replace(/\t/gu, "\\t")
      .replace(/\r/gu, "\\r");
    return `"${escaped}"`;
  }

  private genArrayExpression(expr: ArrayExpression): string {
    const elements = expr.elements
      .map((el) => {
        if (el.kind === "SpreadElement") {
          return `*${this.genExpression(el.argument)}`;
        }
        return this.genExpression(el);
      })
      .join(", ");
    return `[${elements}]`;
  }

  private genObjectExpression(expr: ObjectExpression): string {
    if (expr.properties.length === 0) return "{}";

    this.helperFunctions.add(
`class _NS(dict):
    __slots__ = ()
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        for k, v in kwargs.items():
            if isinstance(v, dict) and not isinstance(v, _NS):
                dict.__setitem__(self, k, _NS(**v))
            elif isinstance(v, list):
                dict.__setitem__(self, k, [_NS(**i) if isinstance(i, dict) and not isinstance(i, _NS) else i for i in v])
    def __getattr__(self, key):
        try:
            return self[key]
        except KeyError:
            raise AttributeError(f"'_NS' has no attribute '{key}'")
    def __setattr__(self, key, value):
        self[key] = value
    def to_dict(self):
        result = {}
        for k, v in self.items():
            if isinstance(v, _NS):
                result[k] = v.to_dict()
            elif isinstance(v, list):
                result[k] = [i.to_dict() if isinstance(i, _NS) else i for i in v]
            else:
                result[k] = v
        return result`
    );

    const kwargs = expr.properties.map((prop) => {
      const key = prop.key.kind === "Identifier" ? (prop.key as Identifier).name : this.genStringLiteral(prop.key as StringLiteral);
      const value = this.genExpression(prop.value);
      return `${key}=${value}`;
    });

    return `_NS(${kwargs.join(", ")})`;
  }

  private genObjectKey(prop: ObjectProperty): string {
    if (prop.computed) {
      return `[${this.genExpression(prop.key as Expression)}]`;
    }
    if (prop.key.kind === "StringLiteral") {
      return this.genStringLiteral(prop.key);
    }
    return `"${(prop.key as Identifier).name}"`;
  }

  private genBinaryExpression(expr: BinaryExpression): string {
    const opMap: Record<string, string> = {
      "===": "==",
      "!==": "!=",
    };

    const left = this.genExpression(expr.left);
    const right = this.genExpression(expr.right);
    const op = opMap[expr.operator] ?? expr.operator;

    if (expr.operator === "instanceof") {
      return `isinstance(${left}, ${right})`;
    }
    if (expr.operator === "in") {
      return `${left} in ${right}`;
    }

    const needParens = this.needsBinaryParens(expr);
    const result = `${left} ${op} ${right}`;
    return needParens ? `(${result})` : result;
  }

  private needsBinaryParens(expr: BinaryExpression): boolean {
    return expr.left.kind === "BinaryExpression" || expr.left.kind === "LogicalExpression" ||
           expr.right.kind === "BinaryExpression" || expr.right.kind === "LogicalExpression";
  }

  private genUnaryExpression(expr: UnaryExpression): string {
    const operand = this.genExpression(expr.operand);
    switch (expr.operator) {
      case "!":
        return `not ${operand}`;
      case "typeof":
        return `type(${operand})`;
      case "void":
        return `None`;
      case "-":
        return expr.operand.kind === "NumericLiteral" ? `-${operand}` : `(-${operand})`;
      case "+":
        return operand;
      default:
        return `${expr.operator}${operand}`;
    }
  }

  private genLogicalExpression(expr: LogicalExpression): string {
    const opMap: Record<string, string> = {
      "&&": "and",
      "||": "or",
    };

    const left = this.genExpression(expr.left);
    const right = this.genExpression(expr.right);

    if (expr.operator === "??") {
      return `${right} if ${left} is None else ${left}`;
    }

    const op = opMap[expr.operator] ?? expr.operator;
    return `${left} ${op} ${right}`;
  }

  private genAssignmentExpression(expr: AssignmentExpression): string {
    const left = this.genExpression(expr.left);
    const right = this.genExpression(expr.right);
    return `${left} ${expr.operator} ${right}`;
  }

  private genCallExpression(expr: CallExpression): string {
    if (this.isConsoleLog(expr)) {
      return this.genConsoleLog(expr);
    }

    if (this.isSuperCall(expr)) {
      return this.genSuperCall(expr);
    }

    if (this.isArrayMethod(expr)) {
      return this.genArrayMethod(expr);
    }

    if (this.isStringMethod(expr)) {
      return this.genStringMethod(expr);
    }

    if (this.isJsonMethod(expr)) {
      return this.genJsonMethod(expr);
    }

    if (this.isPyJsonMethod(expr)) {
      return this.genPyJsonMethod(expr);
    }

    if (this.isObjectStaticMethod(expr)) {
      return this.genObjectStaticMethod(expr);
    }

    if (this.isMathMethod(expr)) {
      return this.genMathMethod(expr);
    }

    const callee = this.genExpression(expr.callee);
    const args = expr.args
      .map((arg) => {
        if (arg.kind === "SpreadElement") {
          return `*${this.genExpression(arg.argument)}`;
        }
        return this.genExpression(arg);
      })
      .join(", ");
    return `${callee}(${args})`;
  }

  private isConsoleLog(expr: CallExpression): boolean {
    return (
      expr.callee.kind === "MemberExpression" &&
      !expr.callee.computed &&
      expr.callee.object.kind === "Identifier" &&
      (expr.callee.object as Identifier).name === "console" &&
      expr.callee.property.kind === "Identifier"
    );
  }

  private isSuperCall(expr: CallExpression): boolean {
    return (
      expr.callee.kind === "Identifier" &&
      expr.callee.name === "super"
    );
  }

  private genSuperCall(expr: CallExpression): string {
    const args = expr.args
      .map((a) => {
        if (a.kind === "SpreadElement") {
          return `*${this.genExpression(a.argument)}`;
        }
        return this.genExpression(a);
      })
      .join(", ");
    return `super().__init__(${args})`;
  }

  private genConsoleLog(expr: CallExpression): string {
    const method = (expr.callee as MemberExpression).property as Identifier;
    if (method.name === "error") {
      this.needsSys = true;
      const args = expr.args.map((a) => this.genExpression(a)).join(", ");
      return `print(${args}, file=sys.stderr)`;
    }
    const args = expr.args.map((a) => this.genExpression(a)).join(", ");
    return `print(${args})`;
  }

  private isArrayMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const prop = expr.callee.property;
    if (prop.kind !== "Identifier") return false;
    const methodName = prop.name;
    return ["map", "filter", "reduce", "forEach", "find", "some", "every", "push", "pop", "shift", "join", "includes", "indexOf", "slice", "splice", "reverse", "sort", "flat", "flatMap", "concat", "findIndex", "reduceRight"].includes(methodName);
  }

  private genArrayMethod(expr: CallExpression): string {
    const member = expr.callee as MemberExpression;
    const arr = this.genExpression(member.object);
    const prop = member.property as Identifier;
    const method = prop.name;

    switch (method) {
      case "map": {
        const fn = expr.args[0];
        if (fn) {
          const { params, body } = this.extractArrowInfo(fn);
          if (body && params.length === 1) {
            return `[${body} for ${params[0]!} in ${arr}]`;
          }
          if (body && params.length === 2) {
            return `[${body} for ${params[0]!}, ${params[1]!} in enumerate(${arr})]`;
          }
        }
        const fnExpr = fn ? this.genExpression(fn) : "None";
        return `[${fnExpr}(x) for x in ${arr}]`;
      }
      case "filter": {
        const fn = expr.args[0];
        if (fn) {
          const { params, body } = this.extractArrowInfo(fn);
          if (body && params.length === 1) {
            return `[${params[0]!} for ${params[0]!} in ${arr} if ${body}]`;
          }
        }
        const fnExpr = fn ? this.genExpression(fn) : "None";
        return `[x for x in ${arr} if ${fnExpr}(x)]`;
      }
      case "reduce": {
        this.needsFunctools = true;
        const fn = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
        const init = expr.args[1] ? this.genExpression(expr.args[1]) : "None";
        if (init !== "None") {
          return `functools.reduce(${fn}, ${arr}, ${init})`;
        }
        return `functools.reduce(${fn}, ${arr})`;
      }
      case "forEach": {
        const fn = expr.args[0];
        if (fn) {
          const { params, body } = this.extractArrowInfo(fn);
          if (body && params.length === 1) {
            return `for ${params[0]!} in ${arr}: ${body}`;
          }
        }
        const fnExpr = fn ? this.genExpression(fn) : "None";
        return `for x in ${arr}: ${fnExpr}(x)`;
      }
      case "find": {
        const fn = expr.args[0];
        if (fn) {
          const { params, body } = this.extractArrowInfo(fn);
          if (body && params.length === 1) {
            return `next((${params[0]!} for ${params[0]!} in ${arr} if ${body}), None)`;
          }
        }
        return `next((x for x in ${arr} if ${fn ? this.genExpression(fn) : "True"}(x)), None)`;
      }
      case "some":
        return this.genArraySomeEvery(arr, expr.args[0], "any");
      case "every":
        return this.genArraySomeEvery(arr, expr.args[0], "all");
      case "push":
        return `${arr}.append(${expr.args.map((a) => this.genExpression(a)).join(", ")})`;
      case "pop":
        return `${arr}.pop()`;
      case "shift":
        return `${arr}.pop(0)`;
      case "join": {
        const sep = expr.args[0] ? this.genExpression(expr.args[0]) : '""';
        return `${sep}.join(str(x) for x in ${arr})`;
      }
      case "includes": {
        const val = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
        return `${val} in ${arr}`;
      }
      case "indexOf": {
        const val = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
        return `${arr}.index(${val})`;
      }
      case "slice": {
        const start = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
        const end = expr.args[1] ? this.genExpression(expr.args[1]) : "None";
        if (start === "None" && end === "None") return `${arr}[:]`;
        if (end === "None") return `${arr}[${start}:]`;
        return `${arr}[${start}:${end}]`;
      }
      case "splice": {
        const start = expr.args[0] ? this.genExpression(expr.args[0]) : "0";
        const count = expr.args[1] ? this.genExpression(expr.args[1]) : "None";
        if (count === "None") return `del ${arr}[${start}:]`;
        return `del ${arr}[${start}:${start} + ${count}]`;
      }
      case "reverse":
        return `${arr}[::-1]`;
      case "sort": {
        if (expr.args[0]) {
          const fn = this.genExpression(expr.args[0]);
          return `sorted(${arr}, key=${fn})`;
        }
        return `sorted(${arr})`;
      }
      case "flat": {
        const depth = expr.args[0] ? this.genExpression(expr.args[0]) : "1";
        this.helperFunctions.add("def _flatten(lst, depth=1):\n    result = []\n    for item in lst:\n        if isinstance(item, list) and depth > 0:\n            result.extend(_flatten(item, depth - 1))\n        else:\n            result.append(item)\n    return result");
        return `_flatten(${arr}, ${depth})`;
      }
      case "concat": {
        const others = expr.args.map((a) => this.genExpression(a)).join(", ");
        return `${arr} + [${others}]`;
      }
      case "findIndex": {
        const fn = expr.args[0];
        if (fn) {
          const { params, body } = this.extractArrowInfo(fn);
          if (body && params.length === 1) {
            return `next((i for i, ${params[0]!} in enumerate(${arr}) if ${body}), -1)`;
          }
        }
        return `next((i for i, x in enumerate(${arr}) if ${fn ? this.genExpression(fn) : "True"}(x)), -1)`;
      }
      default:
        return `${arr}.${method}(${expr.args.map((a) => this.genExpression(a)).join(", ")})`;
    }
  }

  private genArraySomeEvery(arr: string, fn: Expression | undefined, pyFn: "any" | "all"): string {
    if (fn) {
      const { params, body } = this.extractArrowInfo(fn);
      if (body && params.length === 1) {
        return `${pyFn}(${body} for ${params[0]!} in ${arr})`;
      }
    }
    const fnExpr = fn ? this.genExpression(fn) : "bool";
    return `${pyFn}(${fnExpr}(x) for x in ${arr})`;
  }

  private isStringMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const prop = expr.callee.property;
    if (prop.kind !== "Identifier") return false;
    return [
      "toUpperCase", "toLowerCase", "trim", "trimStart", "trimEnd",
      "split", "startsWith", "endsWith", "replace", "repeat",
      "padStart", "padEnd", "charAt", "substring", "match",
    ].includes(prop.name);
  }

  private genStringMethod(expr: CallExpression): string {
    const member = expr.callee as MemberExpression;
    const obj = this.genExpression(member.object);
    const prop = member.property as Identifier;
    const method = prop.name;

    switch (method) {
      case "toUpperCase": return `${obj}.upper()`;
      case "toLowerCase": return `${obj}.lower()`;
      case "trim": return `${obj}.strip()`;
      case "trimStart": return `${obj}.lstrip()`;
      case "trimEnd": return `${obj}.rstrip()`;
      case "split": {
        const sep = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
        return `${obj}.split(${sep})`;
      }
      case "startsWith": {
        const val = expr.args[0] ? this.genExpression(expr.args[0]) : '""';
        return `${obj}.startswith(${val})`;
      }
      case "endsWith": {
        const val = expr.args[0] ? this.genExpression(expr.args[0]) : '""';
        return `${obj}.endswith(${val})`;
      }
      case "replace": {
        const pattern = expr.args[0] ? this.genExpression(expr.args[0]) : '""';
        const replacement = expr.args[1] ? this.genExpression(expr.args[1]) : '""';
        return `${obj}.replace(${pattern}, ${replacement})`;
      }
      case "repeat": {
        const count = expr.args[0] ? this.genExpression(expr.args[0]) : "1";
        return `${obj} * ${count}`;
      }
      case "padStart": {
        const len = expr.args[0] ? this.genExpression(expr.args[0]) : "0";
        const fill = expr.args[1] ? this.genExpression(expr.args[1]) : '" "';
        return `${obj}.rjust(${len}, ${fill})`;
      }
      case "padEnd": {
        const len = expr.args[0] ? this.genExpression(expr.args[0]) : "0";
        const fill = expr.args[1] ? this.genExpression(expr.args[1]) : '" "';
        return `${obj}.ljust(${len}, ${fill})`;
      }
      case "charAt": {
        const idx = expr.args[0] ? this.genExpression(expr.args[0]) : "0";
        return `${obj}[${idx}]`;
      }
      case "substring": {
        const start = expr.args[0] ? this.genExpression(expr.args[0]) : "0";
        const end = expr.args[1] ? this.genExpression(expr.args[1]) : "None";
        if (end === "None") return `${obj}[${start}:]`;
        return `${obj}[${start}:${end}]`;
      }
      case "match": {
        this.needsRe = true;
        const pattern = expr.args[0] ? this.genExpression(expr.args[0]) : '""';
        return `re.search(${pattern}, ${obj})`;
      }
      default:
        return `${obj}.${method}(${expr.args.map((a) => this.genExpression(a)).join(", ")})`;
    }
  }

  private isJsonMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const obj = expr.callee.object;
    const prop = expr.callee.property;
    if (obj.kind !== "Identifier" || prop.kind !== "Identifier") return false;
    if ((obj as Identifier).name !== "JSON") return false;
    return ["parse", "stringify"].includes((prop as Identifier).name);
  }

  private isPyJsonMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const obj = expr.callee.object;
    const prop = expr.callee.property;
    if (obj.kind !== "Identifier" || prop.kind !== "Identifier") return false;
    if ((obj as Identifier).name !== "json") return false;
    return ["loads", "dumps"].includes((prop as Identifier).name);
  }

  private genPyJsonMethod(expr: CallExpression): string {
    this.needsJson = true;
    const prop = (expr.callee as MemberExpression).property as Identifier;
    const arg = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
    if (prop.name === "loads") {
      return `_NS(**json.loads(${arg}))`;
    }
    return `json.dumps(${arg})`;
  }

  private genJsonMethod(expr: CallExpression): string {
    this.needsJson = true;
    const prop = (expr.callee as MemberExpression).property as Identifier;
    const arg = expr.args[0] ? this.genExpression(expr.args[0]) : "None";
    if (prop.name === "parse") {
      return `_NS(**json.loads(${arg}))`;
    }
    return `json.dumps(${arg})`;
  }

  private isObjectStaticMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const obj = expr.callee.object;
    const prop = expr.callee.property;
    if (obj.kind !== "Identifier" || prop.kind !== "Identifier") return false;
    if ((obj as Identifier).name !== "Object") return false;
    return ["keys", "values", "entries", "assign"].includes((prop as Identifier).name);
  }

  private genObjectStaticMethod(expr: CallExpression): string {
    const prop = (expr.callee as MemberExpression).property as Identifier;
    const arg = expr.args[0] ? this.genExpression(expr.args[0]) : "{}";
    switch (prop.name) {
      case "keys": return `list(${arg}.keys())`;
      case "values": return `list(${arg}.values())`;
      case "entries": return `list(${arg}.items())`;
      case "assign": {
        const sources = expr.args.map((a) => this.genExpression(a)).join(", ");
        return `{**${sources.replace(/, /gu, ", **")}}`;
      }
      default: return `list(${arg}.keys())`;
    }
  }

  private isMathMethod(expr: CallExpression): boolean {
    if (expr.callee.kind !== "MemberExpression" || expr.callee.computed) return false;
    const obj = expr.callee.object;
    if (obj.kind !== "Identifier" || (obj as Identifier).name !== "Math") return false;
    return true;
  }

  private genMathMethod(expr: CallExpression): string {
    const prop = (expr.callee as MemberExpression).property as Identifier;
    const method = prop.name;
    const args = expr.args.map((a) => this.genExpression(a)).join(", ");

    switch (method) {
      case "floor": return `int(${args} // 1)` ;
      case "ceil": return `int(-(-${args} // 1))`;
      case "round": return `round(${args})`;
      case "abs": return `abs(${args})`;
      case "max": return `max(${args})`;
      case "min": return `min(${args})`;
      case "pow": return `pow(${args})`;
      case "sqrt": return `(${args} ** 0.5)`;
      case "PI": return "3.141592653589793";
      case "random": return `__import__('random').random()`;
      default: return `__import__('math').${method}(${args})`;
    }
  }

  private genMemberExpression(expr: MemberExpression): string {
    const obj = this.genExpression(expr.object);

    if (expr.object.kind === "Identifier" && (expr.object as Identifier).name === "console") {
      return obj;
    }

    if (expr.object.kind === "Identifier" && (expr.object as Identifier).name === "Math") {
      const prop = expr.property as Identifier;
      if (prop.name === "PI") return "3.141592653589793";
      if (prop.name === "E") return "2.718281828459045";
      return `__import__('math').${prop.name}`;
    }

    if (expr.object.kind === "Identifier" && (expr.object as Identifier).name === "JSON") {
      return obj;
    }

    if (expr.object.kind === "Identifier" && (expr.object as Identifier).name === "Object") {
      return obj;
    }

    if (expr.computed) {
      const prop = this.genExpression(expr.property);
      return `${obj}[${prop}]`;
    }

    if (expr.property.kind === "Identifier") {
      const propName = (expr.property as Identifier).name;

      if (propName === "length") {
        return `len(${obj})`;
      }

      return `${obj}.${propName}`;
    }

    const prop = this.genExpression(expr.property);
    return `${obj}[${prop}]`;
  }

  private genArrowFunctionExpression(expr: ArrowFunctionExpression): string {
    const prefix = expr.isAsync ? "async " : "";
    const paramStr = this.genParamNames(expr.params);
    const params = this.genParams(expr.params, false);

    if (expr.body.kind !== "BlockStatement") {
      const body = this.genExpression(expr.body);
      return `${prefix}lambda ${paramStr}: ${body}`;
    }

    const lambdaName = `_lambda_${this.lambdaCounter++}`;
    let returnType = "";
    if (expr.returnType) {
      returnType = ` -> ${this.genType(expr.returnType)}`;
    }
    this.emitLine(`${prefix}def ${lambdaName}(${params})${returnType}:`);
    this.indent++;
    this.genBlockBody(expr.body as BlockStatement);
    this.indent--;
    this.emitLine();

    return lambdaName;
  }

  private genFunctionExpression(expr: FunctionExpression): string {
    const lambdaName = expr.name?.name ?? `_fn_${this.lambdaCounter++}`;
    const prefix = expr.isAsync ? "async " : "";
    const params = this.genParams(expr.params, false);
    let returnType = "";
    if (expr.returnType) {
      returnType = ` -> ${this.genType(expr.returnType)}`;
    }
    this.emitLine(`${prefix}def ${lambdaName}(${params})${returnType}:`);
    this.indent++;
    this.genBlockBody(expr.body);
    this.indent--;
    this.emitLine();
    return lambdaName;
  }

  private genTemplateLiteral(expr: TemplateLiteral): string {
    const parts: string[] = [];
    for (let i = 0; i < expr.quasis.length; i++) {
      const quasi = expr.quasis[i]!;
      const escaped = this.escapeFStringContent(quasi.value);
      parts.push(escaped);
      if (i < expr.expressions.length) {
        const pyExpr = this.genExpression(expr.expressions[i]!);
        parts.push(`{${pyExpr}}`);
      }
    }
    const content = parts.join("");
    const quote = content.includes('"') ? "'" : '"';
    return `f${quote}${content}${quote}`;
  }

  private escapeFStringContent(raw: string): string {
    let result = "";
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i]!;
      if (ch === "\\") {
        const next = raw[i + 1];
        if (next === "n" || next === "t" || next === "r" || next === "\\" || next === '"' || next === "'" || next === "0") {
          result += ch + next;
          i++;
        } else if (next === "u") {
          result += raw.slice(i, i + 6);
          i += 5;
        } else {
          result += "\\\\";
        }
      } else if (ch === "{") {
        result += "{{";
      } else if (ch === "}") {
        result += "}}";
      } else {
        result += ch;
      }
    }
    return result;
  }

  private genConditionalExpression(expr: ConditionalExpression): string {
    const consequent = this.genExpression(expr.consequent);
    const test = this.genExpression(expr.test);
    const alternate = this.genExpression(expr.alternate);
    return `${consequent} if ${test} else ${alternate}`;
  }

  private genNewExpression(expr: NewExpression): string {
    const callee = this.genExpression(expr.callee);
    const args = expr.args
      .map((arg) => {
        if (arg.kind === "SpreadElement") {
          return `*${this.genExpression(arg.argument)}`;
        }
        return this.genExpression(arg);
      })
      .join(", ");
    return `${callee}(${args})`;
  }

  private genUpdateExpression(expr: UpdateExpression): string {
    const arg = this.genExpression(expr.argument);
    if (expr.prefix) {
      if (expr.operator === "++") return `(${arg} += 1)`;
      return `(${arg} -= 1)`;
    }
    if (expr.operator === "++") return `(${arg} += 1)`;
    return `(${arg} -= 1)`;
  }

  private extractArrowInfo(fn: Expression): { params: string[]; body: string | null } {
    if (fn.kind === "ArrowFunctionExpression") {
      const params = fn.params.map((p) => p.name.name);
      if (fn.body.kind !== "BlockStatement") {
        return { params, body: this.genExpression(fn.body) };
      }
      return { params, body: null };
    }
    if (fn.kind === "Identifier") {
      return { params: ["x"], body: `${fn.name}(x)` };
    }
    return { params: [], body: null };
  }

  private genParams(params: Parameter[], isFirstSelf: boolean = false): string {
    const parts = params
      .map((p) => {
        let result = "";
        if (p.rest) result += "*";
        result += p.name.name;
        if (p.typeAnnotation) {
          result += `: ${this.genType(p.typeAnnotation)}`;
        }
        if (p.defaultValue) {
          result += `=${this.genExpression(p.defaultValue)}`;
        }
        return result;
      });
    return parts.join(", ");
  }

  private genParamNames(params: Parameter[]): string {
    return params
      .map((p) => {
        let result = "";
        if (p.rest) result += "*";
        result += p.name.name;
        return result;
      })
      .join(", ");
  }

  private genType(typeAnnotation: TypeAnnotation): string {
    return this.genTypeNode(typeAnnotation.typeNode);
  }

  private genTypeNode(node: TypeNode): string {
    switch (node.kind) {
      case "TypeReference": {
        const pyName = TS_TYPE_TO_PYTHON[node.name] ?? node.name;
        if (node.name === "Promise" && node.typeParams.length === 1) {
          this.needsTyping.add("Coroutine");
          this.needsTyping.add("Any");
          const retType = this.genTypeNode(node.typeParams[0]!);
          return `Coroutine[Any, Any, ${retType}]`;
        }
        if (node.typeParams.length > 0) {
          const params = node.typeParams.map((tp) => this.genTypeNode(tp)).join(", ");
          if (pyName === "list" || pyName === "dict" || pyName === "set" || pyName === "tuple") {
            return `${pyName}[${params}]`;
          }
          this.needsTyping.add(pyName);
          return `${pyName}[${params}]`;
        }
        if (["Any", "Optional", "Callable", "Coroutine", "NoReturn"].includes(pyName)) {
          this.needsTyping.add(pyName);
        }
        return pyName;
      }
      case "UnionType": {
        this.needsTyping.add("Union");
        const types = node.types.map((t) => this.genTypeNode(t)).join(", ");
        return `Union[${types}]`;
      }
      case "ArrayType": {
        const elem = this.genTypeNode(node.elementType);
        return `list[${elem}]`;
      }
      case "TypeAnnotation":
        return this.genTypeNode(node.typeNode);
      case "FunctionType": {
        this.needsTyping.add("Callable");
        const paramTypes = node.params
          .map((p) => (p.typeAnnotation ? this.genType(p.typeAnnotation) : "Any"))
          .join(", ");
        const retType = this.genTypeNode(node.returnType);
        return `Callable[[${paramTypes}], ${retType}]`;
      }
      default:
        return "Any";
    }
  }
}

export function generate(program: Program): string {
  const gen = new CodeGenerator();
  return gen.generate(program);
}
