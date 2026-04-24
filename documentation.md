# TSpy Documentation

## Table of Contents

- [Language Reference](#language-reference)
  - [Variables](#variables)
  - [Types & Type Annotations](#types--type-annotations)
  - [Functions](#functions)
  - [Arrow Functions](#arrow-functions)
  - [Classes](#classes)
  - [Interfaces & Type Aliases](#interfaces--type-aliases)
  - [Enums](#enums)
  - [Imports](#imports)
  - [Control Flow](#control-flow)
  - [Loops](#loops)
  - [Error Handling](#error-handling)
  - [Operators](#operators)
  - [Template Literals](#template-literals)
  - [Objects](#objects)
  - [Arrays](#arrays)
  - [Built-in Methods](#built-in-methods)
  - [Async/Await](#asyncawait)
  - [Spread Operator](#spread-operator)
- [Python Integration](#python-integration)
  - [Standard Library](#standard-library)
  - [Third-Party Packages](#third-party-packages)
  - [Import Mapping Rules](#import-mapping-rules)
  - [Using Python APIs](#using-python-apis)
- [CLI Reference](#cli-reference)
- [Programmatic API](#programmatic-api)
- [Limitations](#limitations)

---

## Language Reference

### Variables

TSpy supports `const`, `let`, and `var` declarations. All map to Python variable assignments. Type annotations are preserved as Python type hints.

```typescript
const name: string = "Alice"
let age: number = 30
var active: boolean = true
const nothing: null = null
```

```python
name: str = "Alice"
age: int = 30
active: bool = True
nothing: None = None
```

Variables without initializers default to `None`:

```typescript
let result: string
```

```python
result: str = None
```

### Types & Type Annotations

| TypeScript | Python |
|---|---|
| `number` | `int` |
| `string` | `str` |
| `boolean` | `bool` |
| `any` | `Any` |
| `void` | `None` |
| `null` | `None` |
| `undefined` | `None` |
| `never` | `NoReturn` |
| `unknown` | `Any` |
| `object` | `dict` |
| `bigint` | `int` |

**Generic types:**

| TypeScript | Python |
|---|---|
| `number[]` | `list[int]` |
| `Array<number>` | `list[int]` |
| `Record<string, any>` | `dict[str, Any]` |
| `Map<K, V>` | `dict[K, V]` |
| `Set<T>` | `set[T]` |
| `Promise<T>` | `Coroutine[Any, Any, T]` |
| `Optional<T>` | `Optional[T]` |

**Union types:**

```typescript
const value: string | number = "hello"
```

```python
from typing import Union
value: Union[str, int] = "hello"
```

**Function types:**

```typescript
type Fn = (x: number) => string
```

```python
from typing import Callable
Fn = Callable[[int], str]
```

### Functions

```typescript
function add(a: number, b: number): number {
  return a + b
}

function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}!`
}

function sum(...numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0)
}
```

```python
def add(a: int, b: int) -> int:
    return a + b

def greet(name: str, greeting: str="Hello") -> str:
    return f"{greeting}, {name}!"

def sum(*numbers: list[int]) -> int:
    return functools.reduce(lambda a, b: a + b, numbers, 0)
```

### Arrow Functions

**Single-expression body** → Python `lambda`:

```typescript
const double = (x: number): number => x * 2
const add = (a: number, b: number): number => a + b
```

```python
double = lambda x: x * 2
add = lambda a, b: a + b
```

**Block body** → Python `def`:

```typescript
const fibo = (n: number): number => {
  if (n <= 1) return n
  return fibo(n - 1) + fibo(n - 2)
}
```

```python
def _lambda_0(n: int) -> int:
    if n <= 1:
        return n
    return _lambda_0(n - 1) + _lambda_0(n - 2)

fibo = _lambda_0
```

### Classes

```typescript
class Animal {
  name: string
  sound: string

  constructor(name: string, sound: string) {
    this.name = name
    this.sound = sound
  }

  speak(): string {
    return `${this.name} says ${this.sound}!`
  }

  static create(name: string): Animal {
    return new Animal(name, "...")
  }
}

class Dog extends Animal {
  breed: string

  constructor(name: string, breed: string) {
    super(name, "Woof")
    this.breed = breed
  }

  fetch(item: string): string {
    return `${this.name} fetches the ${item}`
  }
}
```

```python
class Animal:
    def __init__(self, name: str, sound: str):
        self.name = name
        self.sound = sound

    def speak(self) -> str:
        return f"{self.name} says {self.sound}!"

    @staticmethod
    def create(name: str):
        return Animal(name, "...")

class Dog(Animal):
    def __init__(self, name: str, breed: str):
        super().__init__(name, "Woof")
        self.breed = breed

    def fetch(self, item: str) -> str:
        return f"{self.name} fetches the {item}"
```

**Getters & Setters:**

```typescript
class Circle {
  _radius: number

  constructor(radius: number) {
    this._radius = radius
  }

  get area(): number {
    return Math.PI * this._radius ** 2
  }

  set radius(value: number) {
    this._radius = value
  }
}
```

```python
class Circle:
    def __init__(self, radius: int):
        self._radius = radius

    @property
    def area(self):
        return 3.141592653589793 * (self._radius ** 2)

    @radius.setter
    def radius(self, value: int):
        self._radius = value
```

### Interfaces & Type Aliases

Interfaces and type aliases are **erased at compile time** — they exist only for type checking and do not produce any Python output.

```typescript
interface User {
  name: string
  age: number
}

type Point = { x: number; y: number }
```

```python
# (no output - types are erased)
```

### Enums

```typescript
enum Status {
  Active = 1,
  Inactive = 0,
  Pending = 2
}
```

```python
from enum import Enum

class Status(Enum):
    Active = 1
    Inactive = 0
    Pending = 2
```

Auto-assigned enums:

```typescript
enum Direction {
  Up,
  Down,
  Left,
  Right
}
```

```python
from enum import Enum, auto

class Direction(Enum):
    Up = auto()
    Down = auto()
    Left = auto()
    Right = auto()
```

### Imports

TSpy maps TypeScript imports directly to Python imports:

```typescript
import * as np from "numpy"              // import numpy as np
import { DataFrame } from "pandas"        // from pandas import DataFrame
import json from "json"                   // import json
import * as os from "os"                  // import os
import { read_csv, to_datetime } from "pandas"  // from pandas import read_csv, to_datetime
```

See [Import Mapping Rules](#import-mapping-rules) for details.

### Control Flow

**If/Else:**

```typescript
if (score >= 90) {
  grade = "A"
} else if (score >= 80) {
  grade = "B"
} else {
  grade = "C"
}
```

```python
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
else:
    grade = "C"
```

**Switch:**

```typescript
switch (day) {
  case "Saturday":
  case "Sunday":
    type = "weekend"
    break
  default:
    type = "weekday"
}
```

```python
_switch_val_0 = day
if _switch_val_0 == "Saturday" or _switch_val_0 == "Sunday":
    type = "weekend"
else:
    type = "weekday"
```

**Ternary:**

```typescript
const label = x > 0 ? "positive" : "non-positive"
```

```python
label = "positive" if x > 0 else "non-positive"
```

### Loops

**For-of** → Python `for...in`:

```typescript
for (const item of items) {
  console.log(item)
}
```

```python
for item in items:
    print(item)
```

**For-in** → Python `for...in` (same):

```typescript
for (const key in obj) {
  console.log(key)
}
```

```python
for key in obj:
    print(key)
```

**C-style for** → Python `range()` when possible:

```typescript
for (let i = 0; i < 10; i++) {
  console.log(i)
}
```

```python
for i in range(0, 10):
    print(i)
```

**While:**

```typescript
while (x > 0) {
  x -= 1
}
```

```python
while x > 0:
    x -= 1
```

**Do-while:**

```typescript
do {
  x += 1
} while (x < 10)
```

```python
while True:
    x += 1
    if not (x < 10):
        break
```

### Error Handling

```typescript
try {
  riskyOperation()
} catch (e) {
  console.log(`Error: ${e}`)
} finally {
  cleanup()
}
```

```python
try:
    riskyOperation()
except Exception as e:
    print(f"Error: {e}")
finally:
    cleanup()
```

Throw:

```typescript
throw new Error("Something went wrong")
```

```python
raise Error("Something went wrong")
```

### Operators

| TypeScript | Python | Example |
|---|---|---|
| `===` | `==` | `x === 5` → `x == 5` |
| `!==` | `!=` | `x !== 5` → `x != 5` |
| `&&` | `and` | `a && b` → `a and b` |
| `||` | `or` | `a || b` → `a or b` |
| `!` | `not` | `!x` → `not x` |
| `??` | `if...else None` | `x ?? y` → `x if x is not None else y` |
| `typeof` | `type()` | `typeof x` → `type(x)` |
| `instanceof` | `isinstance()` | `x instanceof Foo` → `isinstance(x, Foo)` |
| `in` | `in` | `key in obj` → `key in obj` |

**Assignment operators:**

| TypeScript | Python |
|---|---|
| `x = 5` | `x = 5` |
| `x += 1` | `x += 1` |
| `x -= 1` | `x -= 1` |
| `x *= 2` | `x *= 2` |
| `x /= 2` | `x /= 2` |
| `x %= 2` | `x %= 2` |

### Template Literals

```typescript
const name = "World"
console.log(`Hello, ${name}!`)
console.log(`2 + 3 = ${2 + 3}`)
```

```python
name = "World"
print(f"Hello, {name}!")
print(f"2 + 3 = {2 + 3}")
```

### Objects

TSpy objects compile to a `_NS` class (a `dict` subclass with attribute access) to support both dot notation and dict operations:

```typescript
const person = {
  name: "Alice",
  age: 30,
  hobbies: ["reading", "coding"]
}

console.log(person.name)       // dot access
console.log(person["age"])     // bracket access
console.log(Object.keys(person))
```

```python
person = _NS(name="Alice", age=30, hobbies=["reading", "coding"])

print(person.name)             # dot access
print(person["age"])           # bracket access
print(list(person.keys()))     # Object.keys
```

`_NS` is JSON-serializable and works with Python APIs that expect `dict`:

```typescript
const encoded = JSON.stringify(person)
const decoded = JSON.parse(encoded)
```

```python
encoded = json.dumps(person)
decoded = _NS(**json.loads(encoded))
```

### Arrays

Arrays map directly to Python lists with full method support:

```typescript
const items: number[] = [1, 2, 3, 4, 5]
```

```python
items: list[int] = [1, 2, 3, 4, 5]
```

**Comprehension-optimized methods:**

Array methods that map to Python comprehensions for idiomatic output:

```typescript
items.map(x => x * 2)              // [x * 2 for x in items]
items.filter(x => x > 3)           // [x for x in items if x > 3]
items.map((x, i) => x * i)         // [x * i for x, i in enumerate(items)]
```

### Built-in Methods

**Console:**

```typescript
console.log("info")     // print("info")
console.error("bad")    // print("bad", file=sys.stderr)
```

**Math:**

```typescript
Math.abs(-5)            // abs(-5)
Math.max(1, 2, 3)      // max(1, 2, 3)
Math.min(1, 2, 3)      // min(1, 2, 3)
Math.pow(2, 10)        // pow(2, 10)
Math.sqrt(144)         // (144 ** 0.5)
Math.ceil(4.3)         // int(-(-4.3 // 1))
Math.floor(4.8)        // int(4.8 // 1)
Math.PI                // 3.141592653589793
Math.E                 // 2.718281828459045
```

### Async/Await

```typescript
async function fetchUser(id: number): Promise<string> {
  const response = await fetch(`/api/users/${id}`)
  const data = await response.json()
  return data.name
}
```

```python
from typing import Any, Coroutine

async def fetchUser(id: int) -> Coroutine[Any, Any, str]:
    response = await fetch(f"/api/users/{id}")
    data = await response.json()
    return data.name
```

### Spread Operator

```typescript
const a = [1, 2, 3]
const b = [4, 5, 6]
const combined = [...a, ...b]
```

```python
a = [1, 2, 3]
b = [4, 5, 6]
combined = [*a, *b]
```

---

## Python Integration

### Standard Library

All Python standard library modules work out of the box:

```typescript
import * as json from "json"
import * as os from "os"
import * as sys from "sys"
import * as math from "math"
import * as re from "re"
import * as random from "random"
import * as datetime from "datetime"
import * as collections from "collections"
import * as itertools from "itertools"
import * as hashlib from "hashlib"
import * as pickle from "pickle"
import * as sqlite3 from "sqlite3"
import * as csv from "csv"
import * as pathlib from "pathlib"
import * as subprocess from "subprocess"
import * as threading from "threading"
import * as socket from "socket"
import * as urllib from "urllib.request"
import * as http from "http.client"
import * as logging from "logging"
import * as argparse from "argparse"
import * as tempfile from "tempfile"
import * as shutil from "shutil"
```

Usage example:

```typescript
import * as os from "os"
import * as math from "math"
import * as datetime from "datetime"

console.log(`CWD: ${os.getcwd()}`)
console.log(`Pi: ${math.pi}`)
console.log(`Now: ${datetime.datetime.now()}`)
```

### Third-Party Packages

Any `pip`-installed package works directly:

```typescript
import * as np from "numpy"           // pip install numpy
import * as pd from "pandas"          // pip install pandas
import * as requests from "requests"  // pip install requests
import * as flask from "flask"        // pip install flask
import * as sklearn from "sklearn"    // pip install scikit-learn
import * as PIL from "PIL"            // pip install Pillow
import * as cv2 from "cv2"            // pip install opencv-python
import * as tf from "tensorflow"      // pip install tensorflow
import * as torch from "torch"        // pip install torch
```

**Note:** The package must be installed via `pip` before running. TSpy compiles to Python and uses the real Python runtime.

### Import Mapping Rules

| TSpy Import | Python Output | Rule |
|---|---|---|
| `import * as X from "module"` | `import module as X` | Alias differs from module name |
| `import * as np from "numpy"` | `import numpy` | Alias matches module name (simplified) |
| `import { A, B } from "module"` | `from module import A, B` | Named imports |
| `import X from "module"` | `from module import X` | Default import |
| `import json from "json"` | `import json` | Name matches module (simplified) |

**Relative/local imports:**

```typescript
import { utils } from "./utils"        // from utils import utils
import { helper } from "../lib/helper"  // from lib.helper import helper
```

The `.ts` / `.tsx` / `.tspy` extension is stripped from local paths.

### Using Python APIs

Since TSpy compiles to real Python, you can call any Python API directly:

```typescript
// Subprocess
import * as subprocess from "subprocess"
const result = subprocess.run(["ls", "-la"], capture_output=true, text=true)
console.log(result.stdout)

// SQLite
import * as sqlite3 from "sqlite3"
const conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE users (name TEXT, age INTEGER)")
conn.execute("INSERT INTO users VALUES (?, ?)", ["Alice", 30])

// CSV
import * as csv from "csv"
import * as fs from "fs"

// Regex
import * as re from "re"
const pattern = re.compile("\\d+")
const match = pattern.search("abc123")
if (match) {
  console.log(`Found: ${match.group()}`)
}

// Collections
import * as collections from "collections"
const counter = collections.Counter("hello world")
console.log(counter)

// Itertools
import * as itertools from "itertools"
const perms = itertools.permutations([1, 2, 3], 2)
console.log(list(perms))
```

---

## CLI Reference

```
tspy <command> <input> [output]

Commands:
  compile <input.tspy> [output.py]   Compile to Python file
  run <input.tspy>                    Compile and run with Python
  print <input.tspy>                  Print generated Python to stdout
  ast <input.tspy>                    Print AST as JSON
  tokens <input.tspy>                 Print tokens as JSON
  help                                Show this help

Options:
  <input>     Input .tspy file (also accepts .ts, .tsx)
  [output]    Output .py file (defaults to <input>.py)
```

**Examples:**

```bash
# Compile to Python file
tspy compile app.tspy              # creates app.py
tspy compile app.tspy output.py    # creates output.py

# Compile and immediately run
tspy run app.tspy

# Preview output without writing
tspy print app.tspy

# Debug: inspect AST
tspy ast app.tspy

# Debug: inspect tokens
tspy tokens app.tspy
```

---

## Programmatic API

Use TSpy as a library in your own tools:

```typescript
import { lex, parse, generate } from "ts-py"

const source = `
  const name: string = "World"
  console.log(\`Hello, \${name}!\`)
`

const tokens = lex(source)       // Token[]
const ast = parse(tokens)        // Program
const python = generate(ast)     // string

console.log(python)
// Output:
// name: str = "World"
// print(f"Hello, {name}!")
```

Individual stages:

```typescript
import { Lexer } from "ts-py"
import { Parser } from "ts-py"
import { CodeGenerator } from "ts-py"

const lexer = new Lexer(source)
const tokens = lexer.tokenize()

const parser = new Parser(tokens)
const ast = parser.parse()

const gen = new CodeGenerator()
const python = gen.generate(ast)
```

---

## Limitations

- **No TypeScript runtime** — TSpy compiles to Python, it does not provide a TypeScript runtime. APIs like `Array.prototype`, `Map`, `Set`, `WeakMap` etc. are not polyfilled.
- **Interface/type erasure** — Interfaces and type aliases are erased. No runtime type checking.
- **`switch` fallthrough** — Fallthrough cases in `switch` are grouped into a single condition. Individual fallthrough is not supported.
- **Generator functions** — `function*` and `yield` are not yet supported. Use Python generators via native imports instead.
- **Decorators** — TypeScript decorators are not yet supported. Use Python decorators via native imports.
- **`this` in arrow functions** — Arrow functions inside classes use Python `lambda` which does not capture `self`. Use method syntax instead.
- **Destructuring** — Object destructuring (`const { x, y } = obj`) is not yet supported. Use `obj.x` instead.
- **Optional chaining** — `obj?.prop` compiles to direct attribute access (no null guard).
- **Module system** — No bundling or module resolution. Imports map directly to Python imports.
- **Node.js built-ins** — `fs`, `path`, `http` etc. map to Python equivalents, not Node.js APIs.
