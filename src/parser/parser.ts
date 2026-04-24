import type { Token } from "../lexer/tokens";
import { TokenType } from "../lexer/tokens";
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
  EnumMember,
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
  TemplateElement,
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
  FunctionType,
  Parameter,
  TypeNode,
  BinaryOperator,
} from "../ast/index";

export class Parser {
  private tokens: Token[];
  private pos: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Program {
    const body: Statement[] = [];
    while (!this.at(TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }
    return { kind: "Program", body };
  }

  private cur(): Token {
    return this.tokens[this.pos] ?? this.tokens[this.tokens.length - 1]!;
  }

  private peek(offset: number = 1): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1]!;
  }

  private at(type: TokenType): boolean {
    return this.cur().type === type;
  }

  private eat(type: TokenType): boolean {
    if (this.at(type)) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expect(type: TokenType): Token {
    const tok = this.cur();
    if (tok.type !== type) {
      throw new Error(
        `Expected ${TokenType[type]} but got ${TokenType[tok.type]} (${JSON.stringify(tok.value)}) at line ${tok.line}:${tok.column}`
      );
    }
    this.pos++;
    return tok;
  }

  private eatSemicolons(): void {
    while (this.at(TokenType.Semicolon)) {
      this.pos++;
    }
  }

  private parseStatement(): Statement | null {
    const t = this.cur().type;

    switch (t) {
      case TokenType.Import:
        return this.parseImportDeclaration();
      case TokenType.Export:
        return this.parseExportDeclaration();
      case TokenType.Class:
        return this.parseClassDeclaration();
      case TokenType.Interface:
        return this.parseInterfaceDeclaration();
      case TokenType.Enum:
        return this.parseEnumDeclaration();
      case TokenType.Type:
        return this.parseTypeAliasDeclaration();
      case TokenType.If:
        return this.parseIfStatement();
      case TokenType.While:
        return this.parseWhileStatement();
      case TokenType.Do:
        return this.parseDoWhileStatement();
      case TokenType.For:
        return this.parseForStatement();
      case TokenType.Try:
        return this.parseTryStatement();
      case TokenType.Throw:
        return this.parseThrowStatement();
      case TokenType.Switch:
        return this.parseSwitchStatement();
      case TokenType.Break:
        this.pos++;
        this.eatSemicolons();
        return { kind: "BreakStatement" };
      case TokenType.Continue:
        this.pos++;
        this.eatSemicolons();
        return { kind: "ContinueStatement" };
      case TokenType.Return:
        return this.parseReturnStatement();
      case TokenType.LBrace:
        return this.parseBlockStatement();
      default:
        break;
    }

    if (t === TokenType.Const || t === TokenType.Let || t === TokenType.Var) {
      return this.parseVariableDeclaration();
    }

    if (
      (t === TokenType.Function) ||
      (t === TokenType.Async && this.peek().type === TokenType.Function)
    ) {
      return this.parseFunctionDeclaration();
    }

    const expr = this.parseExpression();
    this.eatSemicolons();
    return { kind: "ExpressionStatement", expression: expr };
  }

  private parseVariableDeclaration(): VariableDeclaration {
    const declaratorTok = this.cur();
    const declarator = declaratorTok.value as "const" | "let" | "var";
    this.pos++;

    const name = this.parseIdentifier();
    let typeAnnotation: TypeAnnotation | null = null;

    if (this.eat(TokenType.Colon)) {
      typeAnnotation = this.parseTypeAnnotation();
    }

    let initializer: Expression | null = null;
    if (this.eat(TokenType.Equals)) {
      initializer = this.parseAssignmentExpressionOrHigher();
    }

    this.eatSemicolons();
    return { kind: "VariableDeclaration", declarator, name, typeAnnotation, initializer };
  }

  private parseFunctionDeclaration(): FunctionDeclaration {
    const isAsync = this.eat(TokenType.Async);
    this.expect(TokenType.Function);
    const name = this.parseIdentifier();
    const params = this.parseFunctionParams();
    let returnType: TypeAnnotation | null = null;
    if (this.eat(TokenType.Colon)) {
      returnType = this.parseTypeAnnotation();
    }
    const body = this.parseBlockStatement();
    return { kind: "FunctionDeclaration", name, params, returnType, body, isAsync };
  }

  private parseReturnStatement(): ReturnStatement {
    this.expect(TokenType.Return);
    let value: Expression | null = null;
    if (
      !this.at(TokenType.Semicolon) &&
      !this.at(TokenType.RBrace) &&
      !this.at(TokenType.EOF)
    ) {
      value = this.parseExpression();
    }
    this.eatSemicolons();
    return { kind: "ReturnStatement", value };
  }

  private parseBlockStatement(): BlockStatement {
    this.expect(TokenType.LBrace);
    const body: Statement[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }
    this.expect(TokenType.RBrace);
    return { kind: "BlockStatement", body };
  }

  private parseIfStatement(): IfStatement {
    this.expect(TokenType.If);
    this.expect(TokenType.LParen);
    const test = this.parseExpression();
    this.expect(TokenType.RParen);
    const consequent = this.parseBlockOrStatement();
    let alternate: IfStatement | BlockStatement | null = null;
    if (this.eat(TokenType.Else)) {
      if (this.at(TokenType.If)) {
        alternate = this.parseIfStatement();
      } else {
        alternate = this.parseBlockOrStatement();
      }
    }
    return { kind: "IfStatement", test, consequent, alternate };
  }

  private parseWhileStatement(): WhileStatement {
    this.expect(TokenType.While);
    this.expect(TokenType.LParen);
    const test = this.parseExpression();
    this.expect(TokenType.RParen);
    const body = this.parseBlockOrStatement();
    return { kind: "WhileStatement", test, body };
  }

  private parseDoWhileStatement(): DoWhileStatement {
    this.expect(TokenType.Do);
    const body = this.parseBlockOrStatement();
    this.expect(TokenType.While);
    this.expect(TokenType.LParen);
    const test = this.parseExpression();
    this.expect(TokenType.RParen);
    this.eatSemicolons();
    return { kind: "DoWhileStatement", test, body };
  }

  private parseForStatement(): Statement {
    this.expect(TokenType.For);
    this.expect(TokenType.LParen);

    if (this.at(TokenType.Const) || this.at(TokenType.Let) || this.at(TokenType.Var)) {
      const decl = this.parseVariableDeclarationNoSemicolon();
      if (this.eat(TokenType.Of)) {
        return this.parseForOfStatement(decl);
      }
      if (this.eat(TokenType.In)) {
        return this.parseForInStatement(decl);
      }
      return this.parseCStyleFor(decl);
    }

    let init: VariableDeclaration | AssignmentExpression | null = null;
    if (!this.at(TokenType.Semicolon)) {
      init = this.parseExpressionOrAssignment() as AssignmentExpression;
    }
    this.expect(TokenType.Semicolon);
    const test = this.at(TokenType.Semicolon) ? null : this.parseExpression();
    this.expect(TokenType.Semicolon);
    const update = this.at(TokenType.RParen) ? null : this.parseExpression();
    this.expect(TokenType.RParen);
    const body = this.parseBlockOrStatement();
    return { kind: "ForStatement", init, test, update, body };
  }

  private parseVariableDeclarationNoSemicolon(): VariableDeclaration {
    const declarator = this.cur().value as "const" | "let" | "var";
    this.pos++;
    const name = this.parseIdentifier();
    let typeAnnotation: TypeAnnotation | null = null;
    if (this.eat(TokenType.Colon)) {
      typeAnnotation = this.parseTypeAnnotation();
    }
    let initializer: Expression | null = null;
    if (this.eat(TokenType.Equals)) {
      initializer = this.parseAssignmentExpressionOrHigher();
    }
    return { kind: "VariableDeclaration", declarator, name, typeAnnotation, initializer };
  }

  private parseForOfStatement(decl: VariableDeclaration): ForOfStatement {
    const right = this.parseExpression();
    this.expect(TokenType.RParen);
    const body = this.parseBlockOrStatement();
    return { kind: "ForOfStatement", left: decl.name, right, body };
  }

  private parseForInStatement(decl: VariableDeclaration): ForInStatement {
    const right = this.parseExpression();
    this.expect(TokenType.RParen);
    const body = this.parseBlockOrStatement();
    return { kind: "ForInStatement", left: decl.name, right, body };
  }

  private parseCStyleFor(initDecl: VariableDeclaration): ForStatement {
    this.expect(TokenType.Semicolon);
    const test = this.at(TokenType.Semicolon) ? null : this.parseExpression();
    this.expect(TokenType.Semicolon);
    const update = this.at(TokenType.RParen) ? null : this.parseExpression();
    this.expect(TokenType.RParen);
    const body = this.parseBlockOrStatement();
    return { kind: "ForStatement", init: initDecl, test, update, body };
  }

  private parseClassDeclaration(): ClassDeclaration {
    this.expect(TokenType.Class);
    const name = this.parseIdentifier();

    let superClass: Expression | null = null;
    const impl: TypeReference[] = [];
    if (this.eat(TokenType.Extends)) {
      superClass = this.parsePostfixExpression();
    }
    if (this.eat(TokenType.Implements)) {
      do {
        impl.push(this.parseTypeReference());
      } while (this.eat(TokenType.Comma));
    }

    this.expect(TokenType.LBrace);
    const body: (MethodDefinition | ClassProperty)[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      if (this.eat(TokenType.Semicolon)) continue;
      body.push(this.parseClassMember());
    }
    this.expect(TokenType.RBrace);
    return { kind: "ClassDeclaration", name, superClass, body, implements: impl };
  }

  private parseClassMember(): MethodDefinition | ClassProperty {
    const isStatic = this.eat(TokenType.Static);
    const isReadonly = this.eat(TokenType.Readonly);
    const isAsync = this.eat(TokenType.Async);

    if (this.at(TokenType.Constructor)) {
      const key: Identifier = { kind: "Identifier", name: "constructor" };
      this.pos++;
      const params = this.parseFunctionParams();
      let returnType: TypeAnnotation | null = null;
      const body = this.parseBlockStatement();
      return { kind: "MethodDefinition", key, kind_type: "constructor", isStatic, params, returnType, body, isAsync: false };
    }

    // Contextual: get/set as identifier followed by identifier then (  → accessor
    const isContextualGet = this.cur().type === TokenType.Identifier && this.cur().value === "get" && this.peek().type === TokenType.Identifier;
    const isContextualSet = this.cur().type === TokenType.Identifier && this.cur().value === "set" && this.peek().type === TokenType.Identifier;

    if (isContextualGet) {
      this.pos++;
      const key = this.parseIdentifier();
      const params = this.parseFunctionParams();
      let returnType: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        returnType = this.parseTypeAnnotation();
      }
      const body = this.parseBlockStatement();
      return { kind: "MethodDefinition", key, kind_type: "get", isStatic, params, returnType, body, isAsync: false };
    }

    if (isContextualSet) {
      this.pos++;
      const key = this.parseIdentifier();
      const params = this.parseFunctionParams();
      let returnType: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        returnType = this.parseTypeAnnotation();
      }
      const body = this.parseBlockStatement();
      return { kind: "MethodDefinition", key, kind_type: "set", isStatic, params, returnType, body, isAsync: false };
    }

    if (this.at(TokenType.LBracket)) {
      const key: Identifier = { kind: "Identifier", name: "__index__" };
      this.pos++;
      if (this.at(TokenType.Identifier)) {
        const prop = this.parseIdentifier();
        key.name = prop.name;
      }
      this.expect(TokenType.RBracket);
      const params = this.parseFunctionParams();
      const body = this.parseBlockStatement();
      return { kind: "MethodDefinition", key, kind_type: "method", isStatic, params, returnType: null, body, isAsync };
    }

    const key = this.parseIdentifier();

    // Check if it's a property (has : or =) or a method (has ()
    if (this.at(TokenType.LParen) || this.at(TokenType.LessThan)) {
      // It's a method
      if (this.at(TokenType.LessThan)) {
        this.skipTypeParameters();
      }
      const params = this.parseFunctionParams();
      let returnType: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        returnType = this.parseTypeAnnotation();
      }
      const body = this.parseBlockStatement();
      return { kind: "MethodDefinition", key, kind_type: "method", isStatic, params, returnType, body, isAsync };
    }

    // It's a property
    let typeAnnotation: TypeAnnotation | null = null;
    if (this.eat(TokenType.Colon)) {
      typeAnnotation = this.parseTypeAnnotation();
    }
    let initializer: Expression | null = null;
    if (this.eat(TokenType.Equals)) {
      initializer = this.parseAssignmentExpressionOrHigher();
    }
    this.eatSemicolons();
    return { kind: "ClassProperty", key, typeAnnotation, initializer, isStatic, readonly: isReadonly };
  }

  private skipTypeParameters(): void {
    let depth = 0;
    while (!this.at(TokenType.EOF)) {
      if (this.at(TokenType.LessThan) || this.at(TokenType.LShift)) {
        depth++;
        this.pos++;
      } else if (this.at(TokenType.GreaterThan)) {
        depth--;
        this.pos++;
        if (depth <= 0) break;
      } else {
        this.pos++;
      }
    }
  }

  private parseFunctionParams(): Parameter[] {
    this.expect(TokenType.LParen);
    const params: Parameter[] = [];
    while (!this.at(TokenType.RParen) && !this.at(TokenType.EOF)) {
      params.push(this.parseParameter());
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RParen);
    return params;
  }

  private parseFunctionParamsFromParen(): Parameter[] {
    this.expect(TokenType.LParen);
    const params: Parameter[] = [];
    while (!this.at(TokenType.RParen) && !this.at(TokenType.EOF)) {
      params.push(this.parseParameter());
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RParen);
    return params;
  }

  private parseParameter(): Parameter {
    const rest = this.eat(TokenType.DotDotDot);
    const name = this.parseIdentifier();
    let typeAnnotation: TypeAnnotation | null = null;
    if (this.eat(TokenType.Colon)) {
      typeAnnotation = this.parseTypeAnnotation();
    }
    let defaultValue: Expression | null = null;
    if (this.eat(TokenType.Equals)) {
      defaultValue = this.parseAssignmentExpressionOrHigher();
    }
    return { kind: "Parameter", name, typeAnnotation, defaultValue, rest };
  }

  private parseImportDeclaration(): ImportDeclaration {
    this.expect(TokenType.Import);

    let defaultSpecifier: Identifier | null = null;
    let namespaceSpecifier: Identifier | null = null;
    const specifiers: Identifier[] = [];

    if (this.at(TokenType.Star)) {
      this.pos++;
      this.expect(TokenType.As);
      namespaceSpecifier = this.parseIdentifier();
      this.expect(TokenType.From);
    } else if (this.at(TokenType.LBrace)) {
      this.pos++;
      while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
        specifiers.push(this.parseIdentifier());
        if (!this.eat(TokenType.Comma)) break;
      }
      this.expect(TokenType.RBrace);
      this.expect(TokenType.From);
    } else if (this.cur().type === TokenType.Identifier) {
      if (this.peek().type === TokenType.Comma) {
        defaultSpecifier = this.parseIdentifier();
        this.pos++;
        if (this.at(TokenType.LBrace)) {
          this.pos++;
          while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
            specifiers.push(this.parseIdentifier());
            if (!this.eat(TokenType.Comma)) break;
          }
          this.expect(TokenType.RBrace);
        }
        this.expect(TokenType.From);
      } else if (this.peek().type === TokenType.From) {
        defaultSpecifier = this.parseIdentifier();
        this.expect(TokenType.From);
      } else {
        defaultSpecifier = this.parseIdentifier();
        this.expect(TokenType.From);
      }
    }

    const source = this.parseStringLiteral();
    this.eatSemicolons();

    return { kind: "ImportDeclaration", specifiers, defaultSpecifier, namespaceSpecifier, source };
  }

  private parseExportDeclaration(): ExportDeclaration {
    this.expect(TokenType.Export);
    const isDefault = this.eat(TokenType.Default);
    const decl = this.parseStatement();
    if (!decl) throw new Error("Expected declaration after export");
    if (
      decl.kind !== "VariableDeclaration" &&
      decl.kind !== "FunctionDeclaration" &&
      decl.kind !== "ClassDeclaration"
    ) {
      throw new Error(`Cannot export ${decl.kind}`);
    }
    return { kind: "ExportDeclaration", isDefault, declaration: decl };
  }

  private parseTypeAliasDeclaration(): TypeAliasDeclaration {
    this.expect(TokenType.Type);
    const name = this.parseIdentifier();
    const typeParams: Identifier[] = [];
    if (this.eat(TokenType.LessThan)) {
      do {
        typeParams.push(this.parseIdentifier());
      } while (this.eat(TokenType.Comma));
      this.expect(TokenType.GreaterThan);
    }
    this.expect(TokenType.Equals);
    const definition = this.parseTypeNode();
    this.eatSemicolons();
    return { kind: "TypeAliasDeclaration", name, typeParameters: typeParams, definition };
  }

  private parseInterfaceDeclaration(): InterfaceDeclaration {
    this.expect(TokenType.Interface);
    const name = this.parseIdentifier();
    const extendsList: TypeReference[] = [];
    if (this.eat(TokenType.Extends)) {
      do {
        extendsList.push(this.parseTypeReference());
      } while (this.eat(TokenType.Comma));
    }
    this.expect(TokenType.LBrace);
    const members: ObjectProperty[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      if (this.eat(TokenType.Semicolon)) continue;
      const key = this.parseIdentifier();
      let typeAnnotation: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        typeAnnotation = this.parseTypeAnnotation();
      }
      members.push({
        kind: "ObjectProperty",
        key,
        value: { kind: "NullLiteral" },
        computed: false,
        shorthand: false,
      });
    }
    this.expect(TokenType.RBrace);
    return { kind: "InterfaceDeclaration", name, extends: extendsList, members };
  }

  private parseEnumDeclaration(): EnumDeclaration {
    this.expect(TokenType.Enum);
    const name = this.parseIdentifier();
    this.expect(TokenType.LBrace);
    const members: EnumMember[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      const memberName = this.parseIdentifier();
      let value: Expression | null = null;
      if (this.eat(TokenType.Equals)) {
        value = this.parseAssignmentExpressionOrHigher();
      }
      members.push({ kind: "EnumMember", name: memberName, value });
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RBrace);
    return { kind: "EnumDeclaration", name, members };
  }

  private parseTryStatement(): TryStatement {
    this.expect(TokenType.Try);
    const block = this.parseBlockStatement();
    let handler: CatchClause | null = null;
    if (this.eat(TokenType.Catch)) {
      let param: Identifier | null = null;
      if (this.eat(TokenType.LParen)) {
        param = this.parseIdentifier();
        this.expect(TokenType.RParen);
      }
      const body = this.parseBlockStatement();
      handler = { kind: "CatchClause", param, body };
    }
    let finalizer: BlockStatement | null = null;
    if (this.eat(TokenType.Finally)) {
      finalizer = this.parseBlockStatement();
    }
    return { kind: "TryStatement", block, handler, finalizer };
  }

  private parseThrowStatement(): ThrowStatement {
    this.expect(TokenType.Throw);
    const value = this.parseExpression();
    this.eatSemicolons();
    return { kind: "ThrowStatement", value };
  }

  private parseSwitchStatement(): SwitchStatement {
    this.expect(TokenType.Switch);
    this.expect(TokenType.LParen);
    const discriminant = this.parseExpression();
    this.expect(TokenType.RParen);
    this.expect(TokenType.LBrace);
    const cases: SwitchCase[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      let test: Expression | null = null;
      if (this.eat(TokenType.Case)) {
        test = this.parseExpression();
      } else {
        this.expect(TokenType.Default);
      }
      this.expect(TokenType.Colon);
      const consequent: Statement[] = [];
      while (
        !this.at(TokenType.Case) &&
        !this.at(TokenType.Default) &&
        !this.at(TokenType.RBrace) &&
        !this.at(TokenType.EOF)
      ) {
        const stmt = this.parseStatement();
        if (stmt) consequent.push(stmt);
      }
      cases.push({ kind: "SwitchCase", test, consequent });
    }
    this.expect(TokenType.RBrace);
    return { kind: "SwitchStatement", discriminant, cases };
  }

  private parseBlockOrStatement(): BlockStatement {
    if (this.at(TokenType.LBrace)) {
      return this.parseBlockStatement();
    }
    const stmt = this.parseStatement();
    if (stmt && stmt.kind === "BlockStatement") return stmt;
    return { kind: "BlockStatement", body: stmt ? [stmt] : [] };
  }

  private parseExpression(): Expression {
    return this.parseAssignmentExpressionOrHigher();
  }

  private parseExpressionOrAssignment(): Expression {
    return this.parseAssignmentExpressionOrHigher();
  }

  private parseAssignmentExpressionOrHigher(): Expression {
    const left = this.parseConditionalExpression();

    const assignOps: Record<number, AssignmentExpression["operator"]> = {
      [TokenType.Equals]: "=",
      [TokenType.PlusEquals]: "+=",
      [TokenType.MinusEquals]: "-=",
      [TokenType.StarEquals]: "*=",
      [TokenType.SlashEquals]: "/=",
      [TokenType.PercentEquals]: "%=",
    };

    const op = assignOps[this.cur().type];
    if (op) {
      this.pos++;
      const right = this.parseAssignmentExpressionOrHigher();
      return { kind: "AssignmentExpression", operator: op, left: left as Identifier | MemberExpression, right };
    }

    return left;
  }

  private parseConditionalExpression(): Expression {
    const test = this.parseLogicalOr();
    if (this.eat(TokenType.Question)) {
      const consequent = this.parseAssignmentExpressionOrHigher();
      this.expect(TokenType.Colon);
      const alternate = this.parseAssignmentExpressionOrHigher();
      return { kind: "ConditionalExpression", test, consequent, alternate };
    }
    return test;
  }

  private parseLogicalOr(): Expression {
    let left = this.parseLogicalAnd();
    while (this.at(TokenType.PipePipe) || this.at(TokenType.QuestionQuestion)) {
      const op = this.at(TokenType.PipePipe) ? "||" : "??";
      this.pos++;
      const right = this.parseLogicalAnd();
      left = { kind: "LogicalExpression", operator: op, left, right };
    }
    return left;
  }

  private parseLogicalAnd(): Expression {
    let left = this.parseEquality();
    while (this.at(TokenType.AmpersandAmpersand)) {
      this.pos++;
      const right = this.parseEquality();
      left = { kind: "LogicalExpression", operator: "&&", left, right };
    }
    return left;
  }

  private parseEquality(): Expression {
    let left = this.parseRelational();
    while (
      this.at(TokenType.EqualsEqualsEquals) ||
      this.at(TokenType.NotEqualsEquals) ||
      this.at(TokenType.EqualsEquals) ||
      this.at(TokenType.NotEquals)
    ) {
      const tok = this.cur();
      const opMap: Record<number, BinaryOperator> = {
        [TokenType.EqualsEqualsEquals]: "===",
        [TokenType.NotEqualsEquals]: "!==",
        [TokenType.EqualsEquals]: "==",
        [TokenType.NotEquals]: "!=",
      };
      const op = opMap[tok.type]!;
      this.pos++;
      const right = this.parseRelational();
      left = { kind: "BinaryExpression", operator: op, left, right };
    }
    return left;
  }

  private parseRelational(): Expression {
    let left = this.parseAdditive();
    while (
      this.at(TokenType.LessThan) ||
      this.at(TokenType.GreaterThan) ||
      this.at(TokenType.LessEqual) ||
      this.at(TokenType.GreaterEqual) ||
      this.at(TokenType.Instanceof) ||
      this.at(TokenType.In)
    ) {
      const tok = this.cur();
      if (tok.type === TokenType.Instanceof) {
        this.pos++;
        const right = this.parseAdditive();
        left = { kind: "BinaryExpression", operator: "instanceof" as BinaryOperator, left, right };
      } else if (tok.type === TokenType.In) {
        this.pos++;
        const right = this.parseAdditive();
        left = { kind: "BinaryExpression", operator: "in" as BinaryOperator, left, right };
      } else {
        const opMap: Record<number, BinaryOperator> = {
          [TokenType.LessThan]: "<",
          [TokenType.GreaterThan]: ">",
          [TokenType.LessEqual]: "<=",
          [TokenType.GreaterEqual]: ">=",
        };
        const op = opMap[tok.type]!;
        this.pos++;
        const right = this.parseAdditive();
        left = { kind: "BinaryExpression", operator: op, left, right };
      }
    }
    return left;
  }

  private parseAdditive(): Expression {
    let left = this.parseMultiplicative();
    while (this.at(TokenType.Plus) || this.at(TokenType.Minus)) {
      const op = this.at(TokenType.Plus) ? "+" : "-";
      this.pos++;
      const right = this.parseMultiplicative();
      left = { kind: "BinaryExpression", operator: op, left, right };
    }
    return left;
  }

  private parseMultiplicative(): Expression {
    let left = this.parseExponentiation();
    while (
      this.at(TokenType.Star) ||
      this.at(TokenType.Slash) ||
      this.at(TokenType.Percent)
    ) {
      const opMap: Record<number, BinaryOperator> = {
        [TokenType.Star]: "*",
        [TokenType.Slash]: "/",
        [TokenType.Percent]: "%",
      };
      const op = opMap[this.cur().type]!;
      this.pos++;
      const right = this.parseExponentiation();
      left = { kind: "BinaryExpression", operator: op, left, right };
    }
    return left;
  }

  private parseExponentiation(): Expression {
    let left = this.parseUnary();
    if (this.at(TokenType.StarStar)) {
      this.pos++;
      const right = this.parseExponentiation();
      return { kind: "BinaryExpression", operator: "**", left, right };
    }
    return left;
  }

  private parseUnary(): Expression {
    if (this.at(TokenType.Bang)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "!", operand };
    }
    if (this.at(TokenType.Minus)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "-", operand };
    }
    if (this.at(TokenType.Plus)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "+", operand };
    }
    if (this.at(TokenType.Tilde)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "~", operand };
    }
    if (this.at(TokenType.Typeof)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "typeof", operand };
    }
    if (this.at(TokenType.Void)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "void", operand };
    }
    if (this.at(TokenType.Delete)) {
      this.pos++;
      const operand = this.parseUnary();
      return { kind: "UnaryExpression", operator: "void", operand };
    }
    if (this.at(TokenType.Await)) {
      this.pos++;
      const argument = this.parseUnary();
      return { kind: "AwaitExpression", argument };
    }
    return this.parsePostfixExpression();
  }

  private parsePostfixExpression(): Expression {
    let expr = this.parseCallMemberExpression();

    while (true) {
      if (this.at(TokenType.PlusPlus)) {
        this.pos++;
        expr = { kind: "UpdateExpression", operator: "++", argument: expr, prefix: false };
      } else if (this.at(TokenType.MinusMinus)) {
        this.pos++;
        expr = { kind: "UpdateExpression", operator: "--", argument: expr, prefix: false };
      } else {
        break;
      }
    }

    return expr;
  }

  private parseCallMemberExpression(): Expression {
    let expr = this.parsePrimaryExpression();

    while (true) {
      if (this.at(TokenType.Dot)) {
        this.pos++;
        const property = this.parseIdentifier();
        expr = { kind: "MemberExpression", object: expr, property, computed: false };
      } else if (this.at(TokenType.LBracket)) {
        this.pos++;
        const property = this.parseExpression();
        this.expect(TokenType.RBracket);
        expr = { kind: "MemberExpression", object: expr, property, computed: true };
      } else if (this.at(TokenType.LParen)) {
        const args = this.parseCallArguments();
        expr = { kind: "CallExpression", callee: expr, args, typeArgs: [] };
      } else if (this.at(TokenType.QuestionDot)) {
        this.pos++;
        if (this.at(TokenType.LBracket)) {
          this.pos++;
          const property = this.parseExpression();
          this.expect(TokenType.RBracket);
          expr = { kind: "MemberExpression", object: expr, property, computed: true };
        } else if (this.at(TokenType.LParen)) {
          const args = this.parseCallArguments();
          expr = { kind: "CallExpression", callee: expr, args, typeArgs: [] };
        } else {
          const property = this.parseIdentifier();
          expr = { kind: "MemberExpression", object: expr, property, computed: false };
        }
      } else if (this.at(TokenType.LessThan)) {
        if (this.isNextTypeArgs()) {
          this.skipTypeParameters();
          if (this.at(TokenType.LParen)) {
            const args = this.parseCallArguments();
            expr = { kind: "CallExpression", callee: expr, args, typeArgs: [] };
          }
        } else {
          break;
        }
      } else {
        break;
      }
    }

    return expr;
  }

  private isNextTypeArgs(): boolean {
    let depth = 0;
    let i = this.pos;
    while (i < this.tokens.length) {
      const t = this.tokens[i]!;
      if (t.type === TokenType.LessThan) depth++;
      else if (t.type === TokenType.GreaterThan) {
        depth--;
        if (depth === 0) {
          const next = this.tokens[i + 1];
          return next?.type === TokenType.LParen;
        }
      } else if (depth === 0 && t.type !== TokenType.Comma && t.type !== TokenType.Identifier) {
        return false;
      }
      i++;
    }
    return false;
  }

  private parseCallArguments(): (Expression | SpreadElement)[] {
    this.expect(TokenType.LParen);
    const args: (Expression | SpreadElement)[] = [];
    while (!this.at(TokenType.RParen) && !this.at(TokenType.EOF)) {
      if (this.at(TokenType.DotDotDot)) {
        this.pos++;
        const argument = this.parseAssignmentExpressionOrHigher();
        args.push({ kind: "SpreadElement", argument });
      } else {
        args.push(this.parseAssignmentExpressionOrHigher());
      }
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RParen);
    return args;
  }

  private parsePrimaryExpression(): Expression {
    const t = this.cur().type;

    if (t === TokenType.This) {
      this.pos++;
      return { kind: "ThisExpression" };
    }

    if (t === TokenType.Super) {
      this.pos++;
      return { kind: "Identifier", name: "super" };
    }

    if (t === TokenType.New) {
      return this.parseNewExpression();
    }

    if (t === TokenType.Identifier) {
      const id = this.parseIdentifier();
      if (this.at(TokenType.Arrow)) {
        return this.parseArrowFunction([this.makeParam(id)]);
      }
      return id;
    }

    if (t === TokenType.Number) {
      return this.parseNumericLiteral();
    }

    if (t === TokenType.String) {
      return this.parseStringLiteral();
    }

    if (t === TokenType.True) {
      this.pos++;
      return { kind: "BooleanLiteral", value: true };
    }

    if (t === TokenType.False) {
      this.pos++;
      return { kind: "BooleanLiteral", value: false };
    }

    if (t === TokenType.Null) {
      this.pos++;
      return { kind: "NullLiteral" };
    }

    if (t === TokenType.Undefined) {
      this.pos++;
      return { kind: "UndefinedLiteral" };
    }

    if (
      t === TokenType.TemplateFull ||
      t === TokenType.TemplateHead
    ) {
      return this.parseTemplateLiteral();
    }

    if (t === TokenType.LBracket) {
      return this.parseArrayExpression();
    }

    if (t === TokenType.LBrace) {
      return this.parseObjectExpression();
    }

    if (t === TokenType.LParen) {
      return this.parseParenthesizedOrArrow();
    }

    if (t === TokenType.Function) {
      return this.parseFunctionExpression();
    }

    if (t === TokenType.Async && this.peek().type === TokenType.Function) {
      return this.parseFunctionExpression();
    }

    if (t === TokenType.Async && this.peek().type === TokenType.LParen) {
      const isAsync = this.eat(TokenType.Async);
      const params = this.parseFunctionParamsFromParen();
      let returnType: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        returnType = this.parseTypeAnnotation();
      }
      this.expect(TokenType.Arrow);
      const body = this.parseArrowBody();
      return { kind: "ArrowFunctionExpression", params, returnType, body, isAsync };
    }

    throw new Error(
      `Unexpected token ${TokenType[t]} (${JSON.stringify(this.cur().value)}) at line ${this.cur().line}:${this.cur().column}`
    );
  }

  private parseNewExpression(): NewExpression {
    this.expect(TokenType.New);
    let callee = this.parsePrimaryExpressionForMember();
    while (this.at(TokenType.Dot)) {
      this.pos++;
      const property = this.parseIdentifier();
      callee = { kind: "MemberExpression", object: callee, property, computed: false };
    }
    let args: (Expression | SpreadElement)[] = [];
    if (this.at(TokenType.LParen)) {
      args = this.parseCallArguments();
    }
    return { kind: "NewExpression", callee, args };
  }

  private parsePrimaryExpressionForMember(): Expression {
    if (this.cur().type === TokenType.Identifier) {
      return this.parseIdentifier();
    }
    return this.parsePrimaryExpression();
  }

  private parseParenthesizedOrArrow(): Expression {
    const start = this.pos;
    this.expect(TokenType.LParen);

    if (this.at(TokenType.RParen)) {
      this.pos++;
      let returnType: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        returnType = this.parseTypeAnnotation();
      }
      if (this.eat(TokenType.Arrow)) {
        const body = this.parseArrowBody();
        return { kind: "ArrowFunctionExpression", params: [], returnType, body, isAsync: false };
      }
      return { kind: "NullLiteral" };
    }

    if (this.at(TokenType.DotDotDot)) {
      this.pos++;
      const name = this.parseIdentifier();
      let typeAnnotation: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) typeAnnotation = this.parseTypeAnnotation();
      this.expect(TokenType.RParen);
      if (this.eat(TokenType.Colon)) {
        this.parseTypeAnnotation();
      }
      this.expect(TokenType.Arrow);
      const body = this.parseArrowBody();
      return {
        kind: "ArrowFunctionExpression",
        params: [{ kind: "Parameter", name, typeAnnotation, defaultValue: null, rest: true }],
        returnType: null,
        body,
        isAsync: false,
      };
    }

    const savedPos = this.pos;

    try {
      const params = this.tryParseArrowParams();
      if (params !== null && this.at(TokenType.Arrow)) {
        this.expect(TokenType.Arrow);
        const body = this.parseArrowBody();
        return { kind: "ArrowFunctionExpression", params, returnType: null, body, isAsync: false };
      }
    } catch {
      // Not arrow params, fall through
    }

    this.pos = savedPos;
    const expr = this.parseExpression();
    this.expect(TokenType.RParen);
    return expr;
  }

  private tryParseArrowParams(): Parameter[] | null {
    const params: Parameter[] = [];
    let first = true;
    while (!this.at(TokenType.RParen) && !this.at(TokenType.EOF)) {
      if (!first && !this.eat(TokenType.Comma)) return null;
      first = false;

      const rest = this.eat(TokenType.DotDotDot);
      if (this.cur().type !== TokenType.Identifier) return null;
      const name = this.parseIdentifier();
      let typeAnnotation: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        typeAnnotation = this.parseTypeAnnotation();
      }
      let defaultValue: Expression | null = null;
      if (this.eat(TokenType.Equals)) {
        defaultValue = this.parseAssignmentExpressionOrHigher();
      }
      params.push({ kind: "Parameter", name, typeAnnotation, defaultValue, rest });
    }
    if (!this.eat(TokenType.RParen)) return null;
    if (this.eat(TokenType.Colon)) {
      this.parseTypeAnnotation();
    }
    return params;
  }

  private parseArrowBody(): Expression | BlockStatement {
    if (this.at(TokenType.LBrace)) {
      return this.parseBlockStatement();
    }
    return this.parseAssignmentExpressionOrHigher();
  }

  private parseArrowFunction(params: Parameter[]): ArrowFunctionExpression {
    const isAsync = false;
    this.expect(TokenType.Arrow);
    const body = this.parseArrowBody();
    return { kind: "ArrowFunctionExpression", params, returnType: null, body, isAsync };
  }

  private parseFunctionExpression(): FunctionExpression {
    const isAsync = this.eat(TokenType.Async);
    this.expect(TokenType.Function);
    let name: Identifier | null = null;
    if (this.at(TokenType.Identifier)) {
      name = this.parseIdentifier();
    }
    const params = this.parseFunctionParams();
    let returnType: TypeAnnotation | null = null;
    if (this.eat(TokenType.Colon)) {
      returnType = this.parseTypeAnnotation();
    }
    const body = this.parseBlockStatement();
    return { kind: "FunctionExpression", name, params, returnType, body, isAsync };
  }

  private parseTemplateLiteral(): TemplateLiteral {
    const quasis: TemplateElement[] = [];
    const expressions: Expression[] = [];

    if (this.at(TokenType.TemplateFull)) {
      const tok = this.cur();
      this.pos++;
      quasis.push({ kind: "TemplateElement", value: tok.value, tail: true });
      return { kind: "TemplateLiteral", quasis, expressions };
    }

    if (this.at(TokenType.TemplateHead)) {
      const tok = this.cur();
      this.pos++;
      quasis.push({ kind: "TemplateElement", value: tok.value, tail: false });

      const expr = this.parseExpression();
      expressions.push(expr);

      while (this.at(TokenType.TemplateMiddle)) {
        const mid = this.cur();
        this.pos++;
        quasis.push({ kind: "TemplateElement", value: mid.value, tail: false });
        const midExpr = this.parseExpression();
        expressions.push(midExpr);
      }

      if (this.at(TokenType.TemplateTail)) {
        const tail = this.cur();
        this.pos++;
        quasis.push({ kind: "TemplateElement", value: tail.value, tail: true });
      }

      return { kind: "TemplateLiteral", quasis, expressions };
    }

    throw new Error("Expected template literal");
  }

  private parseArrayExpression(): ArrayExpression {
    this.expect(TokenType.LBracket);
    const elements: (Expression | SpreadElement)[] = [];
    while (!this.at(TokenType.RBracket) && !this.at(TokenType.EOF)) {
      if (this.at(TokenType.Comma)) {
        elements.push({ kind: "UndefinedLiteral" });
        this.pos++;
        continue;
      }
      if (this.at(TokenType.DotDotDot)) {
        this.pos++;
        const argument = this.parseAssignmentExpressionOrHigher();
        elements.push({ kind: "SpreadElement", argument });
      } else {
        elements.push(this.parseAssignmentExpressionOrHigher());
      }
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RBracket);
    return { kind: "ArrayExpression", elements };
  }

  private parseObjectExpression(): ObjectExpression {
    this.expect(TokenType.LBrace);
    const properties: ObjectProperty[] = [];
    while (!this.at(TokenType.RBrace) && !this.at(TokenType.EOF)) {
      if (this.eat(TokenType.Comma)) continue;

      let key: Identifier | StringLiteral;
      let computed = false;
      let shorthand = false;

      if (this.at(TokenType.LBracket)) {
        this.pos++;
        const expr = this.parseExpression();
        this.expect(TokenType.RBracket);
        const value = this.eat(TokenType.Colon) ? this.parseAssignmentExpressionOrHigher() : expr;
        properties.push({
          kind: "ObjectProperty",
          key: expr as Identifier | StringLiteral,
          value,
          computed: true,
          shorthand: false,
        });
        this.eat(TokenType.Comma);
        continue;
      }

      if (this.at(TokenType.String)) {
        key = this.parseStringLiteral();
      } else {
        key = this.parseIdentifier();
      }

      if (this.eat(TokenType.Colon)) {
        const value = this.parseAssignmentExpressionOrHigher();
        properties.push({
          kind: "ObjectProperty",
          key,
          value,
          computed,
          shorthand,
        });
      } else {
        shorthand = true;
        properties.push({
          kind: "ObjectProperty",
          key,
          value: key,
          computed,
          shorthand,
        });
      }
      this.eat(TokenType.Comma);
    }
    this.expect(TokenType.RBrace);
    return { kind: "ObjectExpression", properties };
  }

  private parseIdentifier(): Identifier {
    const tok = this.cur();
    if (tok.type !== TokenType.Identifier) {
      const keywordTypes = [
        TokenType.Constructor, TokenType.From, TokenType.As,
        TokenType.Type, TokenType.Static, TokenType.Get, TokenType.Set,
        TokenType.Of, TokenType.Extends, TokenType.Implements,
        TokenType.Delete, TokenType.Void, TokenType.Instanceof,
      ];
      if (keywordTypes.includes(tok.type)) {
        this.pos++;
        return { kind: "Identifier", name: tok.value };
      }
      throw new Error(
        `Expected identifier but got ${TokenType[tok.type]} (${JSON.stringify(tok.value)}) at line ${tok.line}:${tok.column}`
      );
    }
    this.pos++;
    return { kind: "Identifier", name: tok.value };
  }

  private parseNumericLiteral(): NumericLiteral {
    const tok = this.cur();
    this.pos++;
    let value: number;
    if (tok.value.startsWith("0x") || tok.value.startsWith("0X")) {
      value = parseInt(tok.value, 16);
    } else if (tok.value.startsWith("0b") || tok.value.startsWith("0B")) {
      value = parseInt(tok.value.slice(2), 2);
    } else if (tok.value.startsWith("0o") || tok.value.startsWith("0O")) {
      value = parseInt(tok.value.slice(2), 8);
    } else {
      value = parseFloat(tok.value);
    }
    return { kind: "NumericLiteral", value };
  }

  private parseStringLiteral(): StringLiteral {
    const tok = this.cur();
    this.pos++;
    const raw = tok.value;
    const quote = raw[0]!;
    const content = raw.slice(1, -1);
    let value = "";
    for (let i = 0; i < content.length; i++) {
      if (content[i] === "\\") {
        i++;
        const ch = content[i];
        switch (ch) {
          case "n": value += "\n"; break;
          case "t": value += "\t"; break;
          case "r": value += "\r"; break;
          case "\\": value += "\\"; break;
          case "'": value += "'"; break;
          case '"': value += '"'; break;
          case "0": value += "\0"; break;
          case "u": {
            const hex = content.slice(i + 1, i + 5);
            value += String.fromCharCode(parseInt(hex, 16));
            i += 4;
            break;
          }
          default: value += ch ?? ""; break;
        }
      } else {
        value += content[i];
      }
    }
    return { kind: "StringLiteral", value };
  }

  private parseTypeAnnotation(): TypeAnnotation {
    const typeNode = this.parseTypeNode();
    return { kind: "TypeAnnotation", typeNode };
  }

  private parseTypeNode(): TypeNode {
    let type = this.parseSingleTypeNode();

    if (this.at(TokenType.Pipe)) {
      const types: TypeNode[] = [type];
      while (this.eat(TokenType.Pipe)) {
        types.push(this.parseSingleTypeNode());
      }
      type = { kind: "UnionType", types };
    }

    if (this.at(TokenType.LBracket) && this.peek().type === TokenType.RBracket) {
      this.pos++;
      this.pos++;
      type = { kind: "ArrayType", elementType: type };
    }

    return type;
  }

  private parseSingleTypeNode(): TypeNode {
    const keywordTypes: Record<number, string> = {
      [TokenType.Null]: "null",
      [TokenType.Undefined]: "undefined",
      [TokenType.Void]: "void",
      [TokenType.True]: "true",
      [TokenType.False]: "false",
    };

    const keywordName = keywordTypes[this.cur().type];
    if (keywordName) {
      this.pos++;
      return { kind: "TypeReference", name: keywordName, typeParams: [] };
    }

    if (this.cur().type === TokenType.Identifier) {
      const ref = this.parseTypeReference();
      return ref;
    }

    if (this.at(TokenType.LParen)) {
      return this.parseFunctionTypeNode();
    }

    throw new Error(
      `Expected type but got ${TokenType[this.cur().type]} at line ${this.cur().line}:${this.cur().column}`
    );
  }

  private parseTypeReference(): TypeReference {
    const name = this.cur().value;
    this.pos++;
    const typeParams: TypeNode[] = [];
    if (this.at(TokenType.LessThan)) {
      this.pos++;
      do {
        typeParams.push(this.parseTypeNode());
      } while (this.eat(TokenType.Comma));
      this.expect(TokenType.GreaterThan);
    }
    return { kind: "TypeReference", name, typeParams };
  }

  private parseFunctionTypeNode(): FunctionType {
    this.expect(TokenType.LParen);
    const params: Parameter[] = [];
    while (!this.at(TokenType.RParen) && !this.at(TokenType.EOF)) {
      const name = this.parseIdentifier();
      let typeAnnotation: TypeAnnotation | null = null;
      if (this.eat(TokenType.Colon)) {
        typeAnnotation = this.parseTypeAnnotation();
      }
      params.push({ kind: "Parameter", name, typeAnnotation, defaultValue: null, rest: false });
      if (!this.eat(TokenType.Comma)) break;
    }
    this.expect(TokenType.RParen);
    this.expect(TokenType.Arrow);
    const returnType = this.parseTypeNode();
    return { kind: "FunctionType", params, returnType };
  }

  private makeParam(id: Identifier): Parameter {
    return { kind: "Parameter", name: id, typeAnnotation: null, defaultValue: null, rest: false };
  }
}

export function parse(tokens: Token[]): Program {
  const parser = new Parser(tokens);
  return parser.parse();
}
