# TSpy

TypeScript syntax → Python transpiler with native Python library support.

Write TypeScript, run Python. Use any Python library natively.

```typescript
import * as np from "numpy"
import { DataFrame } from "pandas"

const arr = np.array([1, 2, 3, 4, 5])
console.log(`Mean: ${arr.mean()}`)

const df = pd.DataFrame({ name: ["Alice", "Bob"], age: [25, 30] })
console.log(df.describe())
```

Compiles to:

```python
import numpy as np
from pandas import DataFrame

arr = np.array([1, 2, 3, 4, 5])
print(f"Mean: {arr.mean()}")

df = pd.DataFrame(name=["Alice", "Bob"], age=[25, 30])
print(df.describe())
```

## Quick Start

```bash
# Install
git clone <repo> && cd ts-py
bun install

# Compile .tspy → .py
bun run src/cli.ts compile app.tspy

# Compile and run
bun run src/cli.ts run app.tspy

# Preview Python output
bun run src/cli.ts print app.tspy
```

## CLI Commands

| Command | Description |
|---|---|
| `tspy compile <input.tspy> [output.py]` | Compile to Python file |
| `tspy run <input.tspy>` | Compile and execute with Python |
| `tspy print <input.tspy>` | Print generated Python to stdout |
| `tspy ast <input.tspy>` | Print AST as JSON |
| `tspy tokens <input.tspy>` | Print tokens as JSON |
| `tspy help` | Show help |

## TypeScript → Python Mapping

### Types

| TypeScript | Python |
|---|---|
| `number` | `int` |
| `string` | `str` |
| `boolean` | `bool` |
| `any` | `Any` |
| `void` | `None` |
| `null` / `undefined` | `None` |
| `number[]` | `list[int]` |
| `Array<number>` | `list[int]` |
| `Record<string, any>` | `dict[str, Any]` |
| `string \| number` | `Union[str, int]` |
| `Promise<T>` | `Coroutine[Any, Any, T]` |

### Syntax

| TypeScript | Python |
|---|---|
| `console.log(x)` | `print(x)` |
| `===` / `!==` | `==` / `!=` |
| `&&` / `||` / `!` | `and` / `or` / `not` |
| `true` / `false` | `True` / `False` |
| `null` / `undefined` | `None` |
| `typeof x` | `type(x)` |
| `` `Hello ${name}` `` | `f"Hello {name}"` |
| `x ? a : b` | `a if x else b` |
| `x ?? y` | `x if x is not None else y` |
| `arr.length` | `len(arr)` |
| `new Foo(args)` | `Foo(args)` |
| `...arr` | `*arr` |
| `super(args)` | `super().__init__(args)` |

### Imports

| TypeScript | Python |
|---|---|
| `import * as np from "numpy"` | `import numpy as np` |
| `import { DataFrame } from "pandas"` | `from pandas import DataFrame` |
| `import json from "json"` | `import json` |
| `import * as fs from "fs"` | `import fs` |

### Array Methods

| TypeScript | Python |
|---|---|
| `arr.map(x => x * 2)` | `[x * 2 for x in arr]` |
| `arr.filter(x => x > 0)` | `[x for x in arr if x > 0]` |
| `arr.reduce((a, b) => a + b, 0)` | `functools.reduce(lambda a, b: a + b, arr, 0)` |
| `arr.find(x => x > 3)` | `next((x for x in arr if x > 3), None)` |
| `arr.some(x => x > 0)` | `any(x > 0 for x in arr)` |
| `arr.every(x => x > 0)` | `all(x > 0 for x in arr)` |
| `arr.includes(val)` | `val in arr` |
| `arr.indexOf(val)` | `arr.index(val)` |
| `arr.push(val)` | `arr.append(val)` |
| `arr.pop()` | `arr.pop()` |
| `arr.join(",")` | `",".join(str(x) for x in arr)` |
| `arr.slice(1, 3)` | `arr[1:3]` |
| `arr.reverse()` | `arr[::-1]` |
| `arr.flat()` | `_flatten(arr)` |

### String Methods

| TypeScript | Python |
|---|---|
| `s.toUpperCase()` | `s.upper()` |
| `s.toLowerCase()` | `s.lower()` |
| `s.trim()` | `s.strip()` |
| `s.split(",")` | `s.split(",")` |
| `s.startsWith("x")` | `s.startswith("x")` |
| `s.endsWith("x")` | `s.endswith("x")` |
| `s.includes("x")` | `"x" in s` |
| `s.replace("a", "b")` | `s.replace("a", "b")` |
| `s.repeat(3)` | `s * 3` |
| `s.substring(0, 5)` | `s[0:5]` |
| `s.charAt(0)` | `s[0]` |

### Object / JSON

| TypeScript | Python |
|---|---|
| `Object.keys(obj)` | `list(obj.keys())` |
| `Object.values(obj)` | `list(obj.values())` |
| `Object.entries(obj)` | `list(obj.items())` |
| `JSON.parse(s)` | `_NS(**json.loads(s))` |
| `JSON.stringify(obj)` | `json.dumps(obj)` |

### Class

| TypeScript | Python |
|---|---|
| `class Foo { ... }` | `class Foo: ...` |
| `class Foo extends Bar` | `class Foo(Bar):` |
| `constructor(x)` | `def __init__(self, x):` |
| `static method()` | `@staticmethod def method():` |
| `get prop()` | `@property def prop(self):` |
| `set prop(v)` | `@prop.setter def prop(self, v):` |
| `this.x` | `self.x` |

## Python Library Usage

Use any Python library directly — no bindings, no FFI, no wrappers:

```typescript
import * as json from "json"           // Standard library
import * as os from "os"               // Standard library
import * as math from "math"           // Standard library
import * as re from "re"               // Standard library
import * as datetime from "datetime"   // Standard library
import * as collections from "collections"
import * as random from "random"
import * as itertools from "itertools"
import * as http from "http.client"
import * as sqlite3 from "sqlite3"
import * as hashlib from "hashlib"
import * as pickle from "pickle"

// Third-party (pip install first)
import * as np from "numpy"
import * as pd from "pandas"
import * as requests from "requests"
import * as flask from "flask"
import * as sklearn from "sklearn"
import * as PIL from "PIL"
```

Python libraries work natively because TSpy compiles to real Python — `import * as np from "numpy"` becomes `import numpy as np`.

## Architecture

```
src/
├── lexer/
│   ├── tokens.ts       Token types (100+)
│   └── lexer.ts        Lexer with template literal support
├── ast/
│   └── index.ts        AST node definitions (45+ types)
├── parser/
│   └── parser.ts       Recursive descent parser
├── codegen/
│   └── index.ts        Python code generator (60+ TS→Python mappings)
├── visitor/
│   └── index.ts        AST walker & transformer
├── cli.ts              CLI entry point
└── index.ts            Public API
```

Pipeline: `.tspy` → **Lexer** → Tokens → **Parser** → AST → **CodeGen** → `.py`

## License

MIT
