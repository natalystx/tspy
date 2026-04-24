import { lex } from "./lexer/lexer";
import { parse } from "./parser/parser";
import { generate } from "./codegen/index";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

function main(): void {
  const args = process.argv.slice(2);
  const command = args[0];
  const inputFile = args[1];

  if (!command || command === "help" || command === "--help") {
    printHelp();
    return;
  }

  if (!inputFile) {
    console.error("Error: No input file specified");
    printHelp();
    process.exit(1);
  }

  const inputPath = resolve(inputFile);
  if (!existsSync(inputPath)) {
    console.error(`Error: File not found: ${inputPath}`);
    process.exit(1);
  }

  const source = readFileSync(inputPath, "utf-8");

  try {
    const tokens = lex(source);
    const ast = parse(tokens);
    const python = generate(ast);

    switch (command) {
      case "compile": {
        const outputPath = args[2] ?? inputPath.replace(/\.(tspy|ts|tsx)$/u, ".py");
        writeFileSync(outputPath, python, "utf-8");
        console.log(`Compiled: ${inputPath} -> ${outputPath}`);
        break;
      }
      case "run": {
        const tmpPath = resolve(`/tmp/tspy_${Date.now()}.py`);
        writeFileSync(tmpPath, python, "utf-8");
        try {
          const result = execSync(`python3 ${tmpPath}`, {
            stdio: "inherit",
            cwd: resolve(inputPath, ".."),
          });
        } catch (e) {
          process.exit(1);
        } finally {
          try {
            unlinkSync(tmpPath);
          } catch {}
        }
        break;
      }
      case "print":
      case "emit": {
        console.log(python);
        break;
      }
      case "ast": {
        console.log(JSON.stringify(ast, null, 2));
        break;
      }
      case "tokens": {
        console.log(JSON.stringify(tokens, null, 2));
        break;
      }
      default:
        console.error(`Unknown command: ${command}`);
        printHelp();
        process.exit(1);
    }
  } catch (e: any) {
    console.error(`\n❌ Error: ${e.message}`);
    if (e.stack) {
      const lines = e.stack.split("\n").slice(1, 5);
      for (const line of lines) {
        console.error(`  ${line.trim()}`);
      }
    }
    process.exit(1);
  }
}

function printHelp(): void {
  console.log(`
TSpy - TypeScript syntax → Python code

Usage:
  tspy <command> <input> [output]

Commands:
  compile <input.tspy> [output.py]   Compile to Python file
  run <input.tspy>                    Compile and run with Python
  print <input.tspy>                  Print generated Python to stdout
  ast <input.tspy>                    Print AST as JSON
  tokens <input.tspy>                 Print tokens as JSON
  help                                Show this help

Examples:
  tspy compile app.tspy               # Creates app.py
  tspy compile app.tspy out.py        # Creates out.py
  tspy run app.tspy                   # Compiles and runs
  tspy print app.tspy                 # Preview Python output

Python Library Usage:
  import * as np from "numpy"       # → import numpy as np
  import { DataFrame } from "pandas" # → from pandas import DataFrame
  import fs from "fs"               # → from fs import fs
`);
}

let ast: any;
let tokens: any;

main();
