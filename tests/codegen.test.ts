import { describe, test, expect } from "bun:test";
import { lex } from "../src/lexer/lexer";
import { parse } from "../src/parser/parser";
import { generate } from "../src/codegen/index";

function transpile(source: string): string {
  return generate(parse(lex(source)));
}

function transpileNoHelpers(source: string): string {
  const py = transpile(source);
  const lines = py.split("\n");
  const codeLines = lines.filter(
    (l) => !l.startsWith("import ") && !l.startsWith("from ") && !l.startsWith("class _NS")
  );
  return codeLines.join("\n").trim();
}

// ─── Variables ────────────────────────────────────────────────────────────────

describe("Codegen - Variables", () => {
  test("const with type and value", () => {
    expect(transpile("const x: number = 10").trim()).toContain("x: int = 10");
  });

  test("let without type", () => {
    expect(transpile("let x = 10").trim()).toContain("x = 10");
  });

  test("const string", () => {
    expect(transpile('const name: string = "hello"').trim()).toContain('name: str = "hello"');
  });

  test("const boolean", () => {
    expect(transpile("const active: boolean = true").trim()).toContain("active: bool = True");
  });

  test("const null", () => {
    expect(transpile("const x: null = null").trim()).toContain("x: None = None");
  });

  test("const undefined", () => {
    expect(transpile("const x = undefined").trim()).toContain("x = None");
  });

  test("const without initializer", () => {
    expect(transpile("const x: string").trim()).toContain("x: str = None");
  });
});

// ─── Functions ────────────────────────────────────────────────────────────────

describe("Codegen - Functions", () => {
  test("basic function", () => {
    const py = transpile("function add(a: number, b: number): number { return a + b }");
    expect(py).toContain("def add(a: int, b: int) -> int:");
    expect(py).toContain("return a + b");
  });

  test("async function", () => {
    const py = transpile("async function fetch(url: string): Promise<string> { return url }");
    expect(py).toContain("async def fetch(url: str) -> Coroutine[Any, Any, str]:");
  });

  test("function with default parameter", () => {
    const py = transpile('function greet(name: string, greeting: string = "Hello"): string { return name }');
    expect(py).toContain('greeting: str="Hello"');
  });

  test("function with rest parameter", () => {
    const py = transpile("function sum(...numbers: number[]): number { return 0 }");
    expect(py).toContain("*numbers");
  });

  test("function without return type", () => {
    const py = transpile("function foo() { return 1 }");
    expect(py).toContain("def foo():");
  });
});

// ─── Operators ────────────────────────────────────────────────────────────────

describe("Codegen - Operators", () => {
  test("=== maps to ==", () => {
    expect(transpile("const x = a === b")).toContain("a == b");
  });

  test("!== maps to !=", () => {
    expect(transpile("const x = a !== b")).toContain("a != b");
  });

  test("&& maps to and", () => {
    expect(transpile("const x = a && b")).toContain("a and b");
  });

  test("|| maps to or", () => {
    expect(transpile("const x = a || b")).toContain("a or b");
  });

  test("! maps to not", () => {
    expect(transpile("const x = !a")).toContain("not a");
  });

  test("?? maps to if...else None", () => {
    const py = transpile("const x = a ?? b");
    expect(py).toContain("if a is None else a");
  });

  test("typeof maps to type()", () => {
    expect(transpile("const x = typeof a")).toContain("type(a)");
  });

  test("ternary maps to if/else", () => {
    const py = transpile("const x = a ? b : c");
    expect(py).toContain("b if a else c");
  });
});

// ─── Console.log ──────────────────────────────────────────────────────────────

describe("Codegen - Console", () => {
  test("console.log → print", () => {
    expect(transpile("console.log(42)")).toContain("print(42)");
  });

  test("console.log with multiple args", () => {
    expect(transpile("console.log(1, 2, 3)")).toContain("print(1, 2, 3)");
  });

  test("console.error → print with sys.stderr", () => {
    const py = transpile("console.error('bad')");
    expect(py).toContain("import sys");
    expect(py).toContain("file=sys.stderr");
  });
});

// ─── Template Literals ────────────────────────────────────────────────────────

describe("Codegen - Template Literals", () => {
  test("template literal → f-string", () => {
    expect(transpile("const name = `hello ${x}`")).toContain('f"hello {x}"');
  });

  test("template literal with expression", () => {
    expect(transpile("const s = `${a + b}`")).toContain('f"{a + b}"');
  });

  test("template literal with multiple expressions", () => {
    const py = transpile("const s = `${a} and ${b}`");
    expect(py).toContain("f");
    expect(py).toContain("{a}");
    expect(py).toContain("{b}");
  });
});

// ─── Arrays ───────────────────────────────────────────────────────────────────

describe("Codegen - Arrays", () => {
  test("array literal", () => {
    expect(transpile("const x = [1, 2, 3]")).toContain("[1, 2, 3]");
  });

  test("arr.length → len(arr)", () => {
    expect(transpile("const x = arr.length")).toContain("len(arr)");
  });

  test("arr.map → list comprehension", () => {
    expect(transpile("const x = arr.map(n => n * 2)")).toContain("[n * 2 for n in arr]");
  });

  test("arr.filter → list comprehension with if", () => {
    expect(transpile("const x = arr.filter(n => n > 0)")).toContain("[n for n in arr if n > 0]");
  });

  test("arr.reduce → functools.reduce", () => {
    const py = transpile("const x = arr.reduce((a, b) => a + b, 0)");
    expect(py).toContain("functools.reduce");
    expect(py).toContain("lambda a, b: a + b");
  });

  test("arr.find → next() with generator", () => {
    const py = transpile("const x = arr.find(n => n > 3)");
    expect(py).toContain("next((n for n in arr if n > 3), None)");
  });

  test("arr.some → any()", () => {
    expect(transpile("const x = arr.some(n => n > 0)")).toContain("any(n > 0 for n in arr)");
  });

  test("arr.every → all()", () => {
    expect(transpile("const x = arr.every(n => n > 0)")).toContain("all(n > 0 for n in arr)");
  });

  test("arr.includes → in", () => {
    expect(transpile("const x = arr.includes(val)")).toContain("val in arr");
  });

  test("arr.indexOf → .index()", () => {
    expect(transpile("const x = arr.indexOf(val)")).toContain("arr.index(val)");
  });

  test("arr.push → .append()", () => {
    expect(transpile("arr.push(val)")).toContain("arr.append(val)");
  });

  test("arr.pop → .pop()", () => {
    expect(transpile("arr.pop()")).toContain("arr.pop()");
  });

  test("arr.join → .join()", () => {
    expect(transpile('const x = arr.join(",")')).toContain('",".join(str(x) for x in arr)');
  });

  test("arr.slice → slice", () => {
    expect(transpile("const x = arr.slice(1, 3)")).toContain("arr[1:3]");
  });

  test("arr.reverse → [::-1]", () => {
    expect(transpile("const x = arr.reverse()")).toContain("arr[::-1]");
  });

  test("spread in array", () => {
    expect(transpile("const x = [...a, ...b]")).toContain("[*a, *b]");
  });
});

// ─── String Methods ───────────────────────────────────────────────────────────

describe("Codegen - String Methods", () => {
  test("toUpperCase → upper()", () => {
    expect(transpile("const x = s.toUpperCase()")).toContain("s.upper()");
  });

  test("toLowerCase → lower()", () => {
    expect(transpile("const x = s.toLowerCase()")).toContain("s.lower()");
  });

  test("trim → strip()", () => {
    expect(transpile("const x = s.trim()")).toContain("s.strip()");
  });

  test("trimStart → lstrip()", () => {
    expect(transpile("const x = s.trimStart()")).toContain("s.lstrip()");
  });

  test("trimEnd → rstrip()", () => {
    expect(transpile("const x = s.trimEnd()")).toContain("s.rstrip()");
  });

  test("split → split()", () => {
    expect(transpile('const x = s.split(",")')).toContain('s.split(",")');
  });

  test("startsWith → startswith()", () => {
    expect(transpile('const x = s.startsWith("hello")')).toContain('s.startswith("hello")');
  });

  test("endsWith → endswith()", () => {
    expect(transpile('const x = s.endsWith("!")')).toContain('s.endswith("!")');
  });

  test("replace → replace()", () => {
    expect(transpile('const x = s.replace("a", "b")')).toContain('s.replace("a", "b")');
  });

  test("repeat → *", () => {
    expect(transpile("const x = s.repeat(3)")).toContain("s * 3");
  });

  test("substring → slice", () => {
    expect(transpile("const x = s.substring(0, 5)")).toContain("s[0:5]");
  });

  test("charAt → index", () => {
    expect(transpile("const x = s.charAt(0)")).toContain("s[0]");
  });
});

// ─── Objects ──────────────────────────────────────────────────────────────────

describe("Codegen - Objects", () => {
  test("object expression → _NS", () => {
    const py = transpile('const x = { name: "Alice", age: 30 }');
    expect(py).toContain("_NS(");
    expect(py).toContain('name="Alice"');
    expect(py).toContain("age=30");
  });

  test("Object.keys → list(dict.keys())", () => {
    expect(transpile("const x = Object.keys(obj)")).toContain("list(obj.keys())");
  });

  test("Object.values → list(dict.values())", () => {
    expect(transpile("const x = Object.values(obj)")).toContain("list(obj.values())");
  });

  test("Object.entries → list(dict.items())", () => {
    expect(transpile("const x = Object.entries(obj)")).toContain("list(obj.items())");
  });

  test("dot access on object", () => {
    expect(transpile("const x = obj.name")).toContain("obj.name");
  });

  test("bracket access on object", () => {
    expect(transpile("const x = obj[0]")).toContain("obj[0]");
  });
});

// ─── JSON ─────────────────────────────────────────────────────────────────────

describe("Codegen - JSON", () => {
  test("JSON.stringify → json.dumps", () => {
    const py = transpile("const x = JSON.stringify(data)");
    expect(py).toContain("import json");
    expect(py).toContain("json.dumps(data)");
  });

  test("JSON.parse → _NS(**json.loads)", () => {
    const py = transpile('const x = JSON.parse(\'{"a":1}\')');
    expect(py).toContain("_NS(**json.loads(");
  });

  test("json.dumps native", () => {
    const py = transpile('const x = json.dumps(data)');
    expect(py).toContain("json.dumps(data)");
  });

  test("json.loads native → _NS", () => {
    const py = transpile('const x = json.loads(\'{"a":1}\')');
    expect(py).toContain("_NS(**json.loads(");
  });
});

// ─── Math ─────────────────────────────────────────────────────────────────────

describe("Codegen - Math", () => {
  test("Math.abs → abs", () => {
    expect(transpile("const x = Math.abs(-5)")).toContain("abs(-5)");
  });

  test("Math.max → max", () => {
    expect(transpile("const x = Math.max(1, 2)")).toContain("max(1, 2)");
  });

  test("Math.min → min", () => {
    expect(transpile("const x = Math.min(1, 2)")).toContain("min(1, 2)");
  });

  test("Math.pow → pow", () => {
    expect(transpile("const x = Math.pow(2, 10)")).toContain("pow(2, 10)");
  });

  test("Math.sqrt → ** 0.5", () => {
    expect(transpile("const x = Math.sqrt(144)")).toContain("(144 ** 0.5)");
  });

  test("Math.PI → literal", () => {
    expect(transpile("const x = Math.PI")).toContain("3.141592653589793");
  });
});

// ─── Classes ──────────────────────────────────────────────────────────────────

describe("Codegen - Classes", () => {
  test("basic class", () => {
    const py = transpile("class Foo { constructor() {} }");
    expect(py).toContain("class Foo:");
    expect(py).toContain("def __init__(self):");
  });

  test("class with extends", () => {
    const py = transpile("class Dog extends Animal { constructor() { super() } }");
    expect(py).toContain("class Dog(Animal):");
    expect(py).toContain("super().__init__()");
  });

  test("class with method", () => {
    const py = transpile("class Foo { speak(): string { return \"hi\" } }");
    expect(py).toContain("def speak(self) -> str:");
  });

  test("static method", () => {
    const py = transpile("class Foo { static create(): Foo { return new Foo() } }");
    expect(py).toContain("@staticmethod");
    expect(py).toContain("def create() -> Foo:");
  });

  test("getter", () => {
    const py = transpile("class Foo { get value(): number { return 0 } }");
    expect(py).toContain("@property");
    expect(py).toContain("def value(self) -> int:");
  });

  test("setter", () => {
    const py = transpile("class Foo { set value(v: number) {} }");
    expect(py).toContain("@value.setter");
    expect(py).toContain("def value(self, v: int):");
  });

  test("this → self", () => {
    const py = transpile("class Foo { constructor() { this.x = 1 } }");
    expect(py).toContain("self.x = 1");
  });
});

// ─── Imports ──────────────────────────────────────────────────────────────────

describe("Codegen - Imports", () => {
  test("namespace import", () => {
    const py = transpile('import * as np from "numpy"');
    expect(py).toContain("import numpy as np");
  });

  test("namespace import with same name", () => {
    const py = transpile('import * as json from "json"');
    expect(py).toContain("import json");
    expect(py).not.toContain("import json as json");
  });

  test("named imports", () => {
    const py = transpile('import { DataFrame, Series } from "pandas"');
    expect(py).toContain("from pandas import DataFrame, Series");
  });

  test("default import", () => {
    const py = transpile('import json from "json"');
    expect(py).toContain("import json");
  });
});

// ─── Control Flow ────────────────────────────────────────────────────────────

describe("Codegen - Control Flow", () => {
  test("if-else", () => {
    const py = transpile("if (x > 0) { y = 1 } else { y = 2 }");
    expect(py).toContain("if x > 0:");
    expect(py).toContain("else:");
  });

  test("if-else if-else", () => {
    const py = transpile("if (x > 0) { y = 1 } else if (x < 0) { y = -1 } else { y = 0 }");
    expect(py).toContain("elif");
  });

  test("while loop", () => {
    const py = transpile("while (x > 0) { x -= 1 }");
    expect(py).toContain("while x > 0:");
  });

  test("for-of loop", () => {
    const py = transpile("for (const item of items) { console.log(item) }");
    expect(py).toContain("for item in items:");
  });

  test("for-in loop", () => {
    const py = transpile("for (const key in obj) { console.log(key) }");
    expect(py).toContain("for key in obj:");
  });

  test("C-style for loop → range()", () => {
    const py = transpile("for (let i = 0; i < 10; i++) { console.log(i) }");
    expect(py).toContain("for i in range(0, 10):");
  });

  test("do-while loop", () => {
    const py = transpile("do { x += 1 } while (x < 10)");
    expect(py).toContain("while True:");
    expect(py).toContain("break");
  });
});

// ─── Error Handling ────────────────────────────────────────────────────────────

describe("Codegen - Error Handling", () => {
  test("try-catch-finally", () => {
    const py = transpile("try { x() } catch (e) { y() } finally { z() }");
    expect(py).toContain("try:");
    expect(py).toContain("except Exception as e:");
    expect(py).toContain("finally:");
  });

  test("try-catch without param", () => {
    const py = transpile("try { x() } catch { y() }");
    expect(py).toContain("except Exception:");
  });

  test("throw → raise", () => {
    const py = transpile('throw new Error("oops")');
    expect(py).toContain("raise");
  });
});

// ─── Switch ────────────────────────────────────────────────────────────────────

describe("Codegen - Switch", () => {
  test("switch with break grouping", () => {
    const py = transpile('switch (day) { case "Saturday": case "Sunday": type_ = "weekend"; break; default: type_ = "weekday" }');
    expect(py).toContain("if");
    expect(py).toContain('"weekend"');
    expect(py).toContain("else:");
    expect(py).toContain('"weekday"');
  });
});

// ─── Enums ────────────────────────────────────────────────────────────────────

describe("Codegen - Enums", () => {
  test("enum with values", () => {
    const py = transpile("enum Status { Active = 1, Inactive = 0 }");
    expect(py).toContain("from enum import Enum");
    expect(py).toContain("class Status(Enum):");
    expect(py).toContain("Active = 1");
    expect(py).toContain("Inactive = 0");
  });

  test("enum without values → auto()", () => {
    const py = transpile("enum Dir { Up, Down }");
    expect(py).toContain("from enum import Enum, auto");
    expect(py).toContain("Up = auto()");
    expect(py).toContain("Down = auto()");
  });
});

// ─── Arrow Functions ──────────────────────────────────────────────────────────

describe("Codegen - Arrow Functions", () => {
  test("single-expression → lambda", () => {
    expect(transpile("const double = (x: number): number => x * 2")).toContain("lambda x: x * 2");
  });

  test("block body → def", () => {
    const py = transpile("const fn = (x: number): number => { return x * 2 }");
    expect(py).toContain("def _lambda_");
    expect(py).toContain("return x * 2");
  });

  test("multi-param lambda", () => {
    expect(transpile("const add = (a: number, b: number): number => a + b")).toContain("lambda a, b: a + b");
  });
});

// ─── Instanceof ────────────────────────────────────────────────────────────────

describe("Codegen - Instanceof", () => {
  test("instanceof → isinstance()", () => {
    expect(transpile("const x = obj instanceof Foo")).toContain("isinstance(obj, Foo)");
  });
});

// ─── New Expression ──────────────────────────────────────────────────────────

describe("Codegen - New Expression", () => {
  test("new Foo() → Foo()", () => {
    expect(transpile("const x = new Foo()")).toContain("Foo()");
  });

  test("new Foo(1, 2) → Foo(1, 2)", () => {
    expect(transpile("const x = new Foo(1, 2)")).toContain("Foo(1, 2)");
  });
});

// ─── Type Annotations ────────────────────────────────────────────────────────

describe("Codegen - Type Annotations", () => {
  test("number → int", () => {
    expect(transpile("const x: number = 10")).toContain("x: int = 10");
  });

  test("string → str", () => {
    expect(transpile("const x: string = \"hi\"")).toContain("x: str =");
  });

  test("boolean → bool", () => {
    expect(transpile("const x: boolean = true")).toContain("x: bool = True");
  });

  test("any → Any", () => {
    const py = transpile("const x: any = null");
    expect(py).toContain("from typing import");
    expect(py).toContain("Any");
  });

  test("number[] → list[int]", () => {
    expect(transpile("const x: number[] = []")).toContain("x: list[int]");
  });

  test("Array<number> → list[int]", () => {
    expect(transpile("const x: Array<number> = []")).toContain("x: list[int]");
  });

  test("Promise<string> → Coroutine", () => {
    const py = transpile("const x: Promise<string> = null");
    expect(py).toContain("Coroutine[Any, Any, str]");
  });

  test("string | number → Union", () => {
    const py = transpile("const x: string | number = \"hi\"");
    expect(py).toContain("Union[str, int]");
  });
});

// ─── Interfaces & Type Aliases ────────────────────────────────────────────────

describe("Codegen - Type Erasure", () => {
  test("interface produces no output", () => {
    const py = transpile("interface User { name: string; age: number }");
    expect(py.trim()).toBe("");
  });

  test("type alias produces no output", () => {
    const py = transpile("type Point = number");
    expect(py.trim()).toBe("");
  });

  test("interface with variable after it", () => {
    const py = transpile("interface User { name: string } const x = 1");
    expect(py).toContain("x = 1");
    expect(py).not.toContain("interface");
  });
});

// ─── Await ────────────────────────────────────────────────────────────────────

describe("Codegen - Await", () => {
  test("await expression", () => {
    const py = transpile("async function foo() { const x = await bar() }");
    expect(py).toContain("await bar()");
  });
});

// ─── Break & Continue ────────────────────────────────────────────────────────

describe("Codegen - Break & Continue", () => {
  test("break statement", () => {
    const py = transpile("while (true) { break }");
    expect(py).toContain("break");
  });

  test("continue statement", () => {
    const py = transpile("while (true) { continue }");
    expect(py).toContain("continue");
  });
});

// ─── Export ────────────────────────────────────────────────────────────────────

describe("Codegen - Export", () => {
  test("export const", () => {
    const py = transpile("export const PI = 3.14");
    expect(py).toContain("PI = 3.14");
  });

  test("export function", () => {
    const py = transpile("export function foo() {}");
    expect(py).toContain("def foo():");
  });
});

// ─── Update Expression ────────────────────────────────────────────────────────

describe("Codegen - Update Expression", () => {
  test("i++ → i += 1", () => {
    const py = transpile("i++");
    expect(py).toContain("+= 1");
  });

  test("i-- → i -= 1", () => {
    const py = transpile("i--");
    expect(py).toContain("-= 1");
  });
});

// ─── Spread in call ───────────────────────────────────────────────────────────

describe("Codegen - Spread in Call", () => {
  test("spread in function call", () => {
    expect(transpile("foo(...arr)")).toContain("foo(*arr)");
  });
});

// ─── Assignment Operators ────────────────────────────────────────────────────

describe("Codegen - Assignment Operators", () => {
  test("+=", () => {
    expect(transpile("x += 1")).toContain("x += 1");
  });

  test("-=", () => {
    expect(transpile("x -= 1")).toContain("x -= 1");
  });

  test("*=", () => {
    expect(transpile("x *= 2")).toContain("x *= 2");
  });

  test("/=", () => {
    expect(transpile("x /= 2")).toContain("x /= 2");
  });
});

// ─── Empty Block ──────────────────────────────────────────────────────────────

describe("Codegen - Empty Block", () => {
  test("empty function body → pass", () => {
    const py = transpile("function foo() {}");
    expect(py).toContain("pass");
  });

  test("empty if body → pass", () => {
    const py = transpile("if (true) {}");
    expect(py).toContain("pass");
  });
});
