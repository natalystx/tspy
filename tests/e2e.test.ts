import { describe, test, expect } from "bun:test";
import { lex } from "../src/lexer/lexer";
import { parse } from "../src/parser/parser";
import { generate } from "../src/codegen/index";
import { writeFileSync, unlinkSync, existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

function transpile(source: string): string {
  return generate(parse(lex(source)));
}

function runPython(source: string): string {
  const py = transpile(source);
  const tmpPath = resolve(`/tmp/tspy_test_${Date.now()}.py`);
  writeFileSync(tmpPath, py, "utf-8");
  try {
    const result = execSync(`python3 ${tmpPath} 2>&1`, {
      encoding: "utf-8",
      timeout: 5000,
    });
    return result.trim();
  } finally {
    try { unlinkSync(tmpPath); } catch {}
  }
}

// ─── Basic Variables ──────────────────────────────────────────────────────────

describe("E2E - Variables", () => {
  test("number variable", () => {
    expect(runPython("const x: number = 42\nconsole.log(x)")).toBe("42");
  });

  test("string variable", () => {
    expect(runPython('const x: string = "hello"\nconsole.log(x)')).toBe("hello");
  });

  test("boolean variable", () => {
    expect(runPython("const x: boolean = true\nconsole.log(x)")).toBe("True");
  });

  test("null variable", () => {
    expect(runPython("const x = null\nconsole.log(x)")).toBe("None");
  });

  test("undefined variable", () => {
    expect(runPython("const x = undefined\nconsole.log(x)")).toBe("None");
  });
});

// ─── Arithmetic ────────────────────────────────────────────────────────────────

describe("E2E - Arithmetic", () => {
  test("addition", () => {
    expect(runPython("console.log(3 + 4)")).toBe("7");
  });

  test("subtraction", () => {
    expect(runPython("console.log(10 - 3)")).toBe("7");
  });

  test("multiplication", () => {
    expect(runPython("console.log(6 * 7)")).toBe("42");
  });

  test("division", () => {
    expect(runPython("console.log(10 / 3)")).toBe("3.3333333333333335");
  });

  test("modulo", () => {
    expect(runPython("console.log(10 % 3)")).toBe("1");
  });

  test("exponentiation", () => {
    expect(runPython("console.log(2 ** 10)")).toBe("1024");
  });

  test("negation", () => {
    expect(runPython("console.log(-5)")).toBe("-5");
  });
});

// ─── Comparisons ──────────────────────────────────────────────────────────────

describe("E2E - Comparisons", () => {
  test("strict equals", () => {
    expect(runPython("console.log(1 === 1)")).toBe("True");
    expect(runPython("console.log(1 === 2)")).toBe("False");
  });

  test("strict not equals", () => {
    expect(runPython("console.log(1 !== 2)")).toBe("True");
  });

  test("less than", () => {
    expect(runPython("console.log(1 < 2)")).toBe("True");
  });

  test("greater than", () => {
    expect(runPython("console.log(2 > 1)")).toBe("True");
  });

  test("less or equal", () => {
    expect(runPython("console.log(2 <= 2)")).toBe("True");
  });

  test("greater or equal", () => {
    expect(runPython("console.log(2 >= 2)")).toBe("True");
  });
});

// ─── Logical Operators ────────────────────────────────────────────────────────

describe("E2E - Logical Operators", () => {
  test("and", () => {
    expect(runPython("console.log(true && true)")).toBe("True");
    expect(runPython("console.log(true && false)")).toBe("False");
  });

  test("or", () => {
    expect(runPython("console.log(false || true)")).toBe("True");
    expect(runPython("console.log(false || false)")).toBe("False");
  });

  test("not", () => {
    expect(runPython("console.log(!true)")).toBe("False");
    expect(runPython("console.log(!false)")).toBe("True");
  });
});

// ─── Template Literals ────────────────────────────────────────────────────────

describe("E2E - Template Literals", () => {
  test("simple interpolation", () => {
    expect(runPython('const name = "World"\nconsole.log(`Hello, ${name}!`)')).toBe("Hello, World!");
  });

  test("expression interpolation", () => {
    expect(runPython("const a = 3\nconst b = 4\nconsole.log(`${a} + ${b} = ${a + b}`)")).toBe("3 + 4 = 7");
  });
});

// ─── Functions ────────────────────────────────────────────────────────────────

describe("E2E - Functions", () => {
  test("basic function", () => {
    expect(runPython("function double(x: number): number { return x * 2 }\nconsole.log(double(5))")).toBe("10");
  });

  test("function with default param", () => {
    expect(runPython('function greet(name: string, greeting: string = "Hello"): string { return `${greeting}, ${name}` }\nconsole.log(greet("Alice"))')).toBe("Hello, Alice");
    expect(runPython('function greet(name: string, greeting: string = "Hello"): string { return `${greeting}, ${name}` }\nconsole.log(greet("Alice", "Hi"))')).toBe("Hi, Alice");
  });

  test("recursive function", () => {
    expect(runPython("function fib(n: number): number { if (n <= 1) return n; return fib(n - 1) + fib(n - 2) }\nconsole.log(fib(10))")).toBe("55");
  });
});

// ─── Arrow Functions ──────────────────────────────────────────────────────────

describe("E2E - Arrow Functions", () => {
  test("lambda in variable", () => {
    expect(runPython("const double = (x: number): number => x * 2\nconsole.log(double(5))")).toBe("10");
  });

  test("lambda in array map", () => {
    expect(runPython("const nums = [1, 2, 3]\nconst doubled = nums.map(x => x * 2)\nconsole.log(doubled)")).toBe("[2, 4, 6]");
  });
});

// ─── Arrays ───────────────────────────────────────────────────────────────────

describe("E2E - Arrays", () => {
  test("array literal", () => {
    expect(runPython("console.log([1, 2, 3])")).toBe("[1, 2, 3]");
  });

  test("array map", () => {
    expect(runPython("const nums = [1, 2, 3]\nconsole.log(nums.map(x => x * 2))")).toBe("[2, 4, 6]");
  });

  test("array filter", () => {
    expect(runPython("const nums = [1, 2, 3, 4, 5]\nconsole.log(nums.filter(x => x > 3))")).toBe("[4, 5]");
  });

  test("array reduce", () => {
    expect(runPython("const nums = [1, 2, 3, 4, 5]\nconsole.log(nums.reduce((a, b) => a + b, 0))")).toBe("15");
  });

  test("array includes", () => {
    expect(runPython("const nums = [1, 2, 3]\nconsole.log(nums.includes(2))")).toBe("True");
    expect(runPython("const nums = [1, 2, 3]\nconsole.log(nums.includes(5))")).toBe("False");
  });

  test("array indexOf", () => {
    expect(runPython("const nums = [10, 20, 30]\nconsole.log(nums.indexOf(20))")).toBe("1");
  });

  test("array length", () => {
    expect(runPython("const nums = [1, 2, 3]\nconsole.log(nums.length)")).toBe("3");
  });

  test("spread arrays", () => {
    expect(runPython("const a = [1, 2]\nconst b = [3, 4]\nconsole.log([...a, ...b])")).toBe("[1, 2, 3, 4]");
  });

  test("array find", () => {
    expect(runPython("const nums = [1, 2, 3, 4]\nconsole.log(nums.find(x => x > 2))")).toBe("3");
  });

  test("array some", () => {
    expect(runPython("const nums = [1, 2, 3]\nconsole.log(nums.some(x => x > 2))")).toBe("True");
  });

  test("array every", () => {
    expect(runPython("const nums = [2, 4, 6]\nconsole.log(nums.every(x => x % 2 === 0))")).toBe("True");
  });

  test("array push", () => {
    expect(runPython("const nums = [1, 2]\nnums.push(3)\nconsole.log(nums)")).toBe("[1, 2, 3]");
  });

  test("array slice", () => {
    expect(runPython("const nums = [1, 2, 3, 4, 5]\nconsole.log(nums.slice(1, 3))")).toBe("[2, 3]");
  });

  test("array join", () => {
    expect(runPython('const nums = [1, 2, 3]\nconsole.log(nums.join(","))')).toBe("1,2,3");
  });
});

// ─── String Methods ───────────────────────────────────────────────────────────

describe("E2E - String Methods", () => {
  test("toUpperCase", () => {
    expect(runPython('console.log("hello".toUpperCase())')).toBe("HELLO");
  });

  test("toLowerCase", () => {
    expect(runPython('console.log("HELLO".toLowerCase())')).toBe("hello");
  });

  test("trim", () => {
    expect(runPython('console.log("  hi  ".trim())')).toBe("hi");
  });

  test("startsWith", () => {
    expect(runPython('console.log("hello".startsWith("he"))')).toBe("True");
  });

  test("endsWith", () => {
    expect(runPython('console.log("hello".endsWith("lo"))')).toBe("True");
  });

  test("replace", () => {
    expect(runPython('console.log("hello".replace("l", "r"))')).toBe("herro");
  });

  test("split", () => {
    expect(runPython('console.log("a-b-c".split("-"))')).toBe("['a', 'b', 'c']");
  });

  test("repeat", () => {
    expect(runPython('console.log("ha".repeat(3))')).toBe("hahaha");
  });

  test("substring", () => {
    expect(runPython('console.log("hello".substring(1, 3))')).toBe("el");
  });
});

// ─── Objects ──────────────────────────────────────────────────────────────────

describe("E2E - Objects", () => {
  test("object with dot access", () => {
    expect(runPython('const p = { name: "Alice" }\nconsole.log(p.name)')).toBe("Alice");
  });

  test("Object.keys", () => {
    expect(runPython('const p = { name: "Alice", age: 30 }\nconsole.log(Object.keys(p))')).toBe("['name', 'age']");
  });

  test("Object.values", () => {
    const result = runPython('const p = { name: "Alice" }\nconsole.log(Object.values(p))');
    expect(result).toContain("Alice");
  });
});

// ─── JSON ─────────────────────────────────────────────────────────────────────

describe("E2E - JSON", () => {
  test("JSON.stringify and JSON.parse", () => {
    const result = runPython('const data = { name: "Alice" }\nconst encoded = JSON.stringify(data)\nconst decoded = JSON.parse(encoded)\nconsole.log(decoded.name)');
    expect(result).toBe("Alice");
  });
});

// ─── Control Flow ──────────────────────────────────────────────────────────────

describe("E2E - Control Flow", () => {
  test("if-else", () => {
    expect(runPython("const x = 5\nif (x > 0) { console.log(\"positive\") } else { console.log(\"negative\") }")).toBe("positive");
  });

  test("if-else if-else", () => {
    expect(runPython("const x = 0\nif (x > 0) { console.log(\"pos\") } else if (x < 0) { console.log(\"neg\") } else { console.log(\"zero\") }")).toBe("zero");
  });

  test("ternary", () => {
    expect(runPython("const x = 5\nconst label = x > 0 ? \"pos\" : \"neg\"\nconsole.log(label)")).toBe("pos");
  });

  test("for-of loop", () => {
    const result = runPython("const items = [10, 20, 30]\nfor (const item of items) { console.log(item) }");
    expect(result).toBe("10\n20\n30");
  });

  test("C-style for loop", () => {
    const result = runPython("for (let i = 0; i < 3; i++) { console.log(i) }");
    expect(result).toBe("0\n1\n2");
  });

  test("while loop", () => {
    const result = runPython("let x = 3\nwhile (x > 0) { console.log(x); x -= 1 }");
    expect(result).toBe("3\n2\n1");
  });

  test("break", () => {
    const result = runPython("for (let i = 0; i < 5; i++) { if (i === 3) break; console.log(i) }");
    expect(result).toBe("0\n1\n2");
  });

  test("continue", () => {
    const result = runPython("for (let i = 0; i < 5; i++) { if (i === 2) continue; console.log(i) }");
    expect(result).toBe("0\n1\n3\n4");
  });
});

// ─── Classes ──────────────────────────────────────────────────────────────────

describe("E2E - Classes", () => {
  test("basic class", () => {
    const result = runPython('class Greeter {\n  greeting: string\n  constructor(greeting: string) { this.greeting = greeting }\n  greet(name: string): string { return `${this.greeting}, ${name}` }\n}\nconst g = new Greeter("Hello")\nconsole.log(g.greet("World"))');
    expect(result).toBe("Hello, World");
  });

  test("class inheritance", () => {
    const result = runPython('class Animal {\n  name: string\n  constructor(name: string) { this.name = name }\n  speak(): string { return `${this.name} speaks` }\n}\nclass Dog extends Animal {\n  breed: string\n  constructor(name: string, breed: string) { super(name); this.breed = breed }\n  fetch(item: string): string { return `${this.name} fetches ${item}` }\n}\nconst d = new Dog("Rex", "Lab")\nconsole.log(d.speak())\nconsole.log(d.fetch("ball"))');
    expect(result).toBe("Rex speaks\nRex fetches ball");
  });

  test("static method", () => {
    const result = runPython("class Counter {\n  static count: number = 0\n  constructor() { Counter.count += 1 }\n  static getCount(): number { return Counter.count }\n}\nnew Counter()\nnew Counter()\nconsole.log(Counter.getCount())");
    expect(result).toBe("2");
  });
});

// ─── Error Handling ────────────────────────────────────────────────────────────

describe("E2E - Error Handling", () => {
  test("try-catch", () => {
    const result = runPython('try { throw new Error("oops") } catch (e) { console.log("caught") }');
    expect(result).toBe("caught");
  });

  test("try-catch-finally", () => {
    const result = runPython('try { console.log("try") } catch (e) { console.log("catch") } finally { console.log("finally") }');
    expect(result).toBe("try\nfinally");
  });
});

// ─── Switch ────────────────────────────────────────────────────────────────────

describe("E2E - Switch", () => {
  test("switch with default", () => {
    const result = runPython('const day = "Saturday"\nswitch (day) {\n  case "Saturday":\n  case "Sunday":\n    console.log("weekend")\n    break\n  default:\n    console.log("weekday")\n}');
    expect(result).toBe("weekend");
  });
});

// ─── Enums ────────────────────────────────────────────────────────────────────

describe("E2E - Enums", () => {
  test("enum with values", () => {
    const result = runPython("enum Status { Active = 1, Inactive = 0 }\nconsole.log(Status.Active)");
    expect(result).toBe("Status.Active");
  });
});

// ─── Nullish Coalescing ────────────────────────────────────────────────────────

describe("E2E - Nullish Coalescing", () => {
  test("null fallback", () => {
    expect(runPython("const x = null ?? 42\nconsole.log(x)")).toBe("42");
  });

  test("non-null value with variable", () => {
    expect(runPython("const a = 5\nconst x = a ?? 42\nconsole.log(x)")).toBe("5");
  });
});

// ─── Math ─────────────────────────────────────────────────────────────────────

describe("E2E - Math", () => {
  test("Math.abs", () => {
    expect(runPython("console.log(Math.abs(-5))")).toBe("5");
  });

  test("Math.max", () => {
    expect(runPython("console.log(Math.max(1, 5, 3))")).toBe("5");
  });

  test("Math.min", () => {
    expect(runPython("console.log(Math.min(1, 5, 3))")).toBe("1");
  });

  test("Math.pow", () => {
    expect(runPython("console.log(Math.pow(2, 10))")).toBe("1024");
  });

  test("Math.sqrt", () => {
    expect(runPython("console.log(Math.sqrt(144))")).toBe("12.0");
  });
});

// ─── Python Standard Library ──────────────────────────────────────────────────

describe("E2E - Python Standard Library", () => {
  test("json module", () => {
    const result = runPython('import * as json from "json"\nconst data = { name: "Alice" }\nconst encoded = json.dumps(data)\nconsole.log(encoded)');
    expect(result).toContain("Alice");
  });

  test("os module", () => {
    const result = runPython('import * as os from "os"\nconsole.log(os.name)');
    expect(result).toBe("posix");
  });

  test("math module", () => {
    const result = runPython('import * as math from "math"\nconsole.log(math.pi > 3)');
    expect(result).toBe("True");
  });

  test("random module", () => {
    const result = runPython('import * as random from "random"\nconst x = random.randint(1, 10)\nconsole.log(x > 0 && x <= 10)');
    expect(result).toBe("True");
  });

  test("datetime module", () => {
    const result = runPython('import * as datetime from "datetime"\nconst now = datetime.datetime.now()\nconsole.log(now.year >= 2024)');
    expect(result).toBe("True");
  });

  test("re module", () => {
    const result = runPython('import * as re from "re"\nconst m = re.search("\\\\d+", "abc123")\nif (m) { console.log(m.group()) }');
    expect(result).toBe("123");
  });
});

// ─── Typeof ───────────────────────────────────────────────────────────────────

describe("E2E - Typeof", () => {
  test("typeof number", () => {
    const result = runPython("console.log(typeof 42)");
    expect(result).toContain("int");
  });

  test("typeof string", () => {
    const result = runPython('console.log(typeof "hi")');
    expect(result).toContain("str");
  });
});

// ─── Assignment operators ────────────────────────────────────────────────────

describe("E2E - Assignment Operators", () => {
  test("+=", () => {
    expect(runPython("let x = 5\nx += 3\nconsole.log(x)")).toBe("8");
  });

  test("-=", () => {
    expect(runPython("let x = 5\nx -= 3\nconsole.log(x)")).toBe("2");
  });

  test("*=", () => {
    expect(runPython("let x = 5\nx *= 3\nconsole.log(x)")).toBe("15");
  });
});

// ─── Complex Programs ─────────────────────────────────────────────────────────

describe("E2E - Complex Programs", () => {
  test("fibonacci", () => {
    const result = runPython("function fib(n: number): number { if (n <= 1) return n; return fib(n - 1) + fib(n - 2) }\nconsole.log(fib(10))");
    expect(result).toBe("55");
  });

  test("class with methods and loops", () => {
    const result = runPython('class Task {\n  title: string\n  done: boolean\n  constructor(title: string) { this.title = title; this.done = false }\n  complete(): void { this.done = true }\n}\nconst tasks = [new Task("a"), new Task("b")]\ntasks[0].complete()\nfor (const t of tasks) { console.log(t.done) }');
    expect(result).toBe("True\nFalse");
  });

  test("array pipeline", () => {
    const result = runPython("const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\nconst result = nums.filter(x => x % 2 === 0).map(x => x * x)\nconsole.log(result)");
    expect(result).toBe("[4, 16, 36, 64, 100]");
  });
});
