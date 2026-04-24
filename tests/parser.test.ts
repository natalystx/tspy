import { describe, test, expect } from "bun:test";
import { lex } from "../src/lexer/lexer";
import { parse } from "../src/parser/parser";
import type {
  Program,
  VariableDeclaration,
  FunctionDeclaration,
  IfStatement,
  ForStatement,
  ForOfStatement,
  ClassDeclaration,
  MethodDefinition,
  ImportDeclaration,
  ArrowFunctionExpression,
  TemplateLiteral,
  BinaryExpression,
  CallExpression,
  MemberExpression,
  ObjectExpression,
  TryStatement,
  SwitchStatement,
  EnumDeclaration,
} from "../src/ast/index";

function parseSrc(source: string): Program {
  return parse(lex(source));
}

function firstStmt(source: string) {
  return parseSrc(source).body[0]!;
}

// ─── Program ──────────────────────────────────────────────────────────────────

describe("Parser - Program", () => {
  test("empty program", () => {
    const ast = parseSrc("");
    expect(ast.kind).toBe("Program");
    expect(ast.body).toHaveLength(0);
  });

  test("multiple statements", () => {
    const ast = parseSrc("const x = 1\nconst y = 2\nconst z = 3");
    expect(ast.body).toHaveLength(3);
  });
});

// ─── Variable Declarations ────────────────────────────────────────────────────

describe("Parser - Variable Declarations", () => {
  test("const with type and initializer", () => {
    const stmt = firstStmt("const x: number = 10") as VariableDeclaration;
    expect(stmt.kind).toBe("VariableDeclaration");
    expect(stmt.declarator).toBe("const");
    expect(stmt.name.name).toBe("x");
    expect(stmt.typeAnnotation).not.toBeNull();
    expect(stmt.initializer).not.toBeNull();
  });

  test("let without type", () => {
    const stmt = firstStmt("let y = 20") as VariableDeclaration;
    expect(stmt.declarator).toBe("let");
    expect(stmt.typeAnnotation).toBeNull();
  });

  test("var declaration", () => {
    const stmt = firstStmt("var z = 30") as VariableDeclaration;
    expect(stmt.declarator).toBe("var");
  });

  test("const without initializer", () => {
    const stmt = firstStmt("const x: string") as VariableDeclaration;
    expect(stmt.initializer).toBeNull();
  });
});

// ─── Function Declarations ────────────────────────────────────────────────────

describe("Parser - Function Declarations", () => {
  test("basic function", () => {
    const stmt = firstStmt("function add(a: number, b: number): number { return a + b }") as FunctionDeclaration;
    expect(stmt.kind).toBe("FunctionDeclaration");
    expect(stmt.name.name).toBe("add");
    expect(stmt.params).toHaveLength(2);
    expect(stmt.returnType).not.toBeNull();
    expect(stmt.isAsync).toBe(false);
  });

  test("async function", () => {
    const stmt = firstStmt("async function fetch(url: string): Promise<void> { return }") as FunctionDeclaration;
    expect(stmt.isAsync).toBe(true);
  });

  test("function with default parameter", () => {
    const stmt = firstStmt('function greet(name: string, greeting: string = "Hello"): string { return name }') as FunctionDeclaration;
    expect(stmt.params[1]!.defaultValue).not.toBeNull();
  });

  test("function with rest parameter", () => {
    const stmt = firstStmt("function sum(...numbers: number[]): number { return 0 }") as FunctionDeclaration;
    expect(stmt.params[0]!.rest).toBe(true);
    expect(stmt.params[0]!.name.name).toBe("numbers");
  });

  test("function without return type", () => {
    const stmt = firstStmt("function foo() {}") as FunctionDeclaration;
    expect(stmt.returnType).toBeNull();
  });
});

// ─── Return Statement ────────────────────────────────────────────────────────

describe("Parser - Return Statement", () => {
  test("return with value", () => {
    const ast = parseSrc("function f() { return 42 }");
    const fn = ast.body[0] as FunctionDeclaration;
    const ret = fn.body.body[0];
    expect(ret.kind).toBe("ReturnStatement");
  });

  test("return without value", () => {
    const ast = parseSrc("function f() { return }");
    const fn = ast.body[0] as FunctionDeclaration;
    const ret = fn.body.body[0] as any;
    expect(ret.kind).toBe("ReturnStatement");
    expect(ret.value).toBeNull();
  });
});

// ─── If Statement ─────────────────────────────────────────────────────────────

describe("Parser - If Statement", () => {
  test("if-else", () => {
    const stmt = firstStmt("if (x > 0) { y = 1 } else { y = 2 }") as IfStatement;
    expect(stmt.kind).toBe("IfStatement");
    expect(stmt.consequent).not.toBeNull();
    expect(stmt.alternate).not.toBeNull();
  });

  test("if without else", () => {
    const stmt = firstStmt("if (x > 0) { y = 1 }") as IfStatement;
    expect(stmt.alternate).toBeNull();
  });

  test("if-else if-else chain", () => {
    const stmt = firstStmt("if (x > 0) { y = 1 } else if (x < 0) { y = -1 } else { y = 0 }") as IfStatement;
    expect(stmt.alternate).not.toBeNull();
    expect((stmt.alternate as IfStatement).kind).toBe("IfStatement");
  });
});

// ─── Loops ────────────────────────────────────────────────────────────────────

describe("Parser - Loops", () => {
  test("for loop", () => {
    const stmt = firstStmt("for (let i = 0; i < 10; i++) {}") as ForStatement;
    expect(stmt.kind).toBe("ForStatement");
    expect(stmt.init).not.toBeNull();
    expect(stmt.test).not.toBeNull();
    expect(stmt.update).not.toBeNull();
  });

  test("for-of loop", () => {
    const stmt = firstStmt("for (const item of arr) {}") as ForOfStatement;
    expect(stmt.kind).toBe("ForOfStatement");
    expect(stmt.right).not.toBeNull();
  });

  test("for-in loop", () => {
    const stmt = firstSrc("for (const key in obj) {}");
    expect(stmt.kind).toBe("ForInStatement");
  });

  test("while loop", () => {
    const stmt = firstStmt("while (x > 0) { x -= 1 }");
    expect(stmt.kind).toBe("WhileStatement");
  });

  test("do-while loop", () => {
    const stmt = firstStmt("do { x += 1 } while (x < 10)");
    expect(stmt.kind).toBe("DoWhileStatement");
  });
});

function firstSrc(source: string) {
  return parseSrc(source).body[0]!;
}

// ─── Classes ──────────────────────────────────────────────────────────────────

describe("Parser - Classes", () => {
  test("basic class", () => {
    const stmt = firstStmt("class Foo { constructor() {} speak() {} }") as ClassDeclaration;
    expect(stmt.kind).toBe("ClassDeclaration");
    expect(stmt.name.name).toBe("Foo");
    expect(stmt.body).toHaveLength(2);
  });

  test("class with extends", () => {
    const stmt = firstStmt("class Dog extends Animal { constructor() {} }") as ClassDeclaration;
    expect(stmt.superClass).not.toBeNull();
  });

  test("class with properties", () => {
    const stmt = firstStmt("class Foo { name: string; age: number = 0; constructor() {} }") as ClassDeclaration;
    expect(stmt.body.length).toBeGreaterThanOrEqual(2);
  });

  test("static method", () => {
    const stmt = firstStmt("class Foo { static create(): Foo { return new Foo() } }") as ClassDeclaration;
    const method = stmt.body[0] as MethodDefinition;
    expect(method.isStatic).toBe(true);
  });

  test("getter and setter", () => {
    const stmt = firstStmt("class Foo { get value(): number { return 0 } set value(v: number) {} }") as ClassDeclaration;
    const getter = stmt.body[0] as MethodDefinition;
    const setter = stmt.body[1] as MethodDefinition;
    expect(getter.kind_type).toBe("get");
    expect(setter.kind_type).toBe("set");
  });

  test("async method", () => {
    const stmt = firstStmt("class Foo { async fetch(): Promise<void> {} }") as ClassDeclaration;
    const method = stmt.body[0] as MethodDefinition;
    expect(method.isAsync).toBe(true);
  });
});

// ─── Imports ──────────────────────────────────────────────────────────────────

describe("Parser - Imports", () => {
  test("namespace import", () => {
    const stmt = firstStmt('import * as np from "numpy"') as ImportDeclaration;
    expect(stmt.kind).toBe("ImportDeclaration");
    expect(stmt.namespaceSpecifier).not.toBeNull();
    expect(stmt.namespaceSpecifier!.name).toBe("np");
    expect(stmt.source.value).toBe("numpy");
  });

  test("named imports", () => {
    const stmt = firstStmt('import { DataFrame, Series } from "pandas"') as ImportDeclaration;
    expect(stmt.specifiers).toHaveLength(2);
    expect(stmt.specifiers[0]!.name).toBe("DataFrame");
    expect(stmt.specifiers[1]!.name).toBe("Series");
  });

  test("default import", () => {
    const stmt = firstStmt('import json from "json"') as ImportDeclaration;
    expect(stmt.defaultSpecifier).not.toBeNull();
    expect(stmt.defaultSpecifier!.name).toBe("json");
  });
});

// ─── Expressions ──────────────────────────────────────────────────────────────

describe("Parser - Expressions", () => {
  test("binary expression", () => {
    const stmt = firstStmt("const x = 1 + 2") as VariableDeclaration;
    const init = stmt.initializer as BinaryExpression;
    expect(init.kind).toBe("BinaryExpression");
    expect(init.operator).toBe("+");
  });

  test("comparison operators", () => {
    const stmt = firstStmt("const x = a === b") as VariableDeclaration;
    const init = stmt.initializer as BinaryExpression;
    expect(init.operator).toBe("===");
  });

  test("logical operators", () => {
    const stmt = firstStmt("const x = a && b") as VariableDeclaration;
    const init = stmt.initializer as any;
    expect(init.kind).toBe("LogicalExpression");
    expect(init.operator).toBe("&&");
  });

  test("ternary expression", () => {
    const stmt = firstStmt("const x = a ? b : c") as VariableDeclaration;
    const init = stmt.initializer as any;
    expect(init.kind).toBe("ConditionalExpression");
  });

  test("nullish coalescing", () => {
    const stmt = firstStmt("const x = a ?? b") as VariableDeclaration;
    const init = stmt.initializer as any;
    expect(init.kind).toBe("LogicalExpression");
    expect(init.operator).toBe("??");
  });

  test("unary expressions", () => {
    const stmt1 = firstStmt("const x = !a") as VariableDeclaration;
    expect((stmt1.initializer as any).operator).toBe("!");

    const stmt2 = firstStmt("const x = -a") as VariableDeclaration;
    expect((stmt2.initializer as any).operator).toBe("-");

    const stmt3 = firstStmt("const x = typeof a") as VariableDeclaration;
    expect((stmt3.initializer as any).operator).toBe("typeof");
  });
});

// ─── Call & Member Expressions ────────────────────────────────────────────────

describe("Parser - Call & Member Expressions", () => {
  test("simple call", () => {
    const stmt = firstStmt("foo(1, 2)") as any;
    const call = stmt.expression as CallExpression;
    expect(call.kind).toBe("CallExpression");
    expect(call.args).toHaveLength(2);
  });

  test("method call", () => {
    const stmt = firstStmt("obj.method(1)") as any;
    const call = stmt.expression as CallExpression;
    expect(call.kind).toBe("CallExpression");
    expect((call.callee as MemberExpression).kind).toBe("MemberExpression");
  });

  test("member expression dot", () => {
    const stmt = firstStmt("const x = obj.prop") as VariableDeclaration;
    const mem = stmt.initializer as MemberExpression;
    expect(mem.kind).toBe("MemberExpression");
    expect(mem.computed).toBe(false);
  });

  test("member expression bracket", () => {
    const stmt = firstStmt("const x = obj[0]") as VariableDeclaration;
    const mem = stmt.initializer as MemberExpression;
    expect(mem.computed).toBe(true);
  });

  test("chained member expression", () => {
    const stmt = firstStmt("const x = a.b.c") as VariableDeclaration;
    const mem = stmt.initializer as MemberExpression;
    expect(mem.kind).toBe("MemberExpression");
    expect((mem.object as MemberExpression).kind).toBe("MemberExpression");
  });

  test("console.log", () => {
    const stmt = firstStmt("console.log(42)") as any;
    const call = stmt.expression as CallExpression;
    const callee = call.callee as MemberExpression;
    expect((callee.object as any).name).toBe("console");
    expect((callee.property as any).name).toBe("log");
  });
});

// ─── Arrow Functions ──────────────────────────────────────────────────────────

describe("Parser - Arrow Functions", () => {
  test("single-expression arrow", () => {
    const stmt = firstStmt("const double = (x: number): number => x * 2") as VariableDeclaration;
    const arrow = stmt.initializer as ArrowFunctionExpression;
    expect(arrow.kind).toBe("ArrowFunctionExpression");
    expect(arrow.body.kind).not.toBe("BlockStatement");
  });

  test("block-body arrow", () => {
    const stmt = firstStmt("const fn = (x: number): number => { return x }") as VariableDeclaration;
    const arrow = stmt.initializer as ArrowFunctionExpression;
    expect(arrow.body.kind).toBe("BlockStatement");
  });

  test("arrow with no params", () => {
    const stmt = firstStmt("const fn = (): number => 42") as VariableDeclaration;
    const arrow = stmt.initializer as ArrowFunctionExpression;
    expect(arrow.params).toHaveLength(0);
  });

  test("async arrow", () => {
    const stmt = firstStmt("const fn = async (x: number): Promise<number> => x") as VariableDeclaration;
    const arrow = stmt.initializer as ArrowFunctionExpression;
    expect(arrow.isAsync).toBe(true);
  });
});

// ─── Template Literals ────────────────────────────────────────────────────────

describe("Parser - Template Literals", () => {
  test("template literal with expression", () => {
    const stmt = firstStmt("const x = `hello ${name}!`") as VariableDeclaration;
    const tmpl = stmt.initializer as TemplateLiteral;
    expect(tmpl.kind).toBe("TemplateLiteral");
    expect(tmpl.quasis.length).toBeGreaterThan(0);
    expect(tmpl.expressions.length).toBeGreaterThan(0);
  });
});

// ─── Objects & Arrays ─────────────────────────────────────────────────────────

describe("Parser - Objects & Arrays", () => {
  test("object expression", () => {
    const stmt = firstStmt('const x = { name: "Alice", age: 30 }') as VariableDeclaration;
    const obj = stmt.initializer as ObjectExpression;
    expect(obj.kind).toBe("ObjectExpression");
    expect(obj.properties).toHaveLength(2);
  });

  test("array expression", () => {
    const stmt = firstStmt("const x = [1, 2, 3]") as VariableDeclaration;
    const arr = stmt.initializer as any;
    expect(arr.kind).toBe("ArrayExpression");
    expect(arr.elements).toHaveLength(3);
  });

  test("shorthand property", () => {
    const stmt = firstStmt("const x = { name }") as VariableDeclaration;
    const obj = stmt.initializer as ObjectExpression;
    expect(obj.properties[0]!.shorthand).toBe(true);
  });

  test("computed property", () => {
    const stmt = firstStmt("const x = { [key]: value }") as VariableDeclaration;
    const obj = stmt.initializer as ObjectExpression;
    expect(obj.properties[0]!.computed).toBe(true);
  });

  test("spread in array", () => {
    const stmt = firstStmt("const x = [...arr, 1]") as VariableDeclaration;
    const arr = stmt.initializer as any;
    expect(arr.elements[0]!.kind).toBe("SpreadElement");
  });
});

// ─── Error Handling ────────────────────────────────────────────────────────────

describe("Parser - Error Handling", () => {
  test("try-catch-finally", () => {
    const stmt = firstStmt("try { x } catch (e) { y } finally { z }") as TryStatement;
    expect(stmt.kind).toBe("TryStatement");
    expect(stmt.handler).not.toBeNull();
    expect(stmt.handler!.param!.name).toBe("e");
    expect(stmt.finalizer).not.toBeNull();
  });

  test("try-catch without param", () => {
    const stmt = firstStmt("try { x } catch { y }") as TryStatement;
    expect(stmt.handler).not.toBeNull();
    expect(stmt.handler!.param).toBeNull();
  });

  test("throw statement", () => {
    const stmt = firstStmt('throw new Error("oops")');
    expect(stmt.kind).toBe("ThrowStatement");
  });
});

// ─── Switch ────────────────────────────────────────────────────────────────────

describe("Parser - Switch Statement", () => {
  test("switch with cases and default", () => {
    const stmt = firstStmt('switch (x) { case 1: y = "a"; break; case 2: y = "b"; break; default: y = "c" }') as SwitchStatement;
    expect(stmt.kind).toBe("SwitchStatement");
    expect(stmt.cases.length).toBeGreaterThanOrEqual(2);
  });
});

// ─── Enums ────────────────────────────────────────────────────────────────────

describe("Parser - Enums", () => {
  test("enum with values", () => {
    const stmt = firstStmt("enum Status { Active = 1, Inactive = 0 }") as EnumDeclaration;
    expect(stmt.kind).toBe("EnumDeclaration");
    expect(stmt.name.name).toBe("Status");
    expect(stmt.members).toHaveLength(2);
    expect(stmt.members[0]!.value).not.toBeNull();
  });

  test("enum without values", () => {
    const stmt = firstStmt("enum Dir { Up, Down }") as EnumDeclaration;
    expect(stmt.members[0]!.value).toBeNull();
  });
});

// ─── Type Annotations ────────────────────────────────────────────────────────

describe("Parser - Type Annotations", () => {
  test("basic type", () => {
    const stmt = firstStmt("const x: number = 10") as VariableDeclaration;
    expect(stmt.typeAnnotation).not.toBeNull();
  });

  test("array type", () => {
    const stmt = firstStmt("const x: number[] = []") as VariableDeclaration;
    expect(stmt.typeAnnotation).not.toBeNull();
  });

  test("generic type", () => {
    const stmt = firstStmt("const x: Array<number> = []") as VariableDeclaration;
    expect(stmt.typeAnnotation).not.toBeNull();
  });

  test("union type", () => {
    const stmt = firstStmt("const x: string | number = 10") as VariableDeclaration;
    expect(stmt.typeAnnotation).not.toBeNull();
  });

  test("null type annotation", () => {
    const stmt = firstStmt("const x: null = null") as VariableDeclaration;
    expect(stmt.typeAnnotation).not.toBeNull();
  });
});

// ─── New Expression ──────────────────────────────────────────────────────────

describe("Parser - New Expression", () => {
  test("new with arguments", () => {
    const stmt = firstStmt("const x = new Foo(1, 2)") as VariableDeclaration;
    const init = stmt.initializer as any;
    expect(init.kind).toBe("NewExpression");
    expect(init.args).toHaveLength(2);
  });

  test("new without arguments", () => {
    const stmt = firstStmt("const x = new Foo()") as VariableDeclaration;
    const init = stmt.initializer as any;
    expect(init.kind).toBe("NewExpression");
    expect(init.args).toHaveLength(0);
  });
});

// ─── Super & This ─────────────────────────────────────────────────────────────

describe("Parser - Super & This", () => {
  test("super call in constructor", () => {
    const ast = parseSrc("class Foo extends Bar { constructor() { super() } }");
    const cls = ast.body[0] as ClassDeclaration;
    const ctor = cls.body[0] as MethodDefinition;
    const call = ctor.body.body[0] as any;
    expect(call.expression.callee.name).toBe("super");
  });

  test("this expression", () => {
    const ast = parseSrc("class Foo { constructor() { this.x = 1 } }");
    const cls = ast.body[0] as ClassDeclaration;
    const ctor = cls.body[0] as MethodDefinition;
    const assign = ctor.body.body[0] as any;
    expect(assign.expression.left.object.kind).toBe("ThisExpression");
  });
});
