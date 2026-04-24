import { describe, test, expect } from "bun:test";
import { Lexer } from "../src/lexer/lexer";
import { TokenType, type Token } from "../src/lexer/tokens";

function lex(source: string): Token[] {
  return new Lexer(source).tokenize();
}

function tok(source: string, idx: number = 0): Token {
  return lex(source)[idx]!;
}

function tokType(source: string, idx: number = 0): TokenType {
  return lex(source)[idx]!.type;
}

// ─── Keywords ────────────────────────────────────────────────────────────────

describe("Lexer - Keywords", () => {
  const keywords: [string, TokenType][] = [
    ["const", TokenType.Const],
    ["let", TokenType.Let],
    ["var", TokenType.Var],
    ["function", TokenType.Function],
    ["return", TokenType.Return],
    ["if", TokenType.If],
    ["else", TokenType.Else],
    ["for", TokenType.For],
    ["while", TokenType.While],
    ["do", TokenType.Do],
    ["class", TokenType.Class],
    ["extends", TokenType.Extends],
    ["new", TokenType.New],
    ["this", TokenType.This],
    ["super", TokenType.Super],
    ["import", TokenType.Import],
    ["export", TokenType.Export],
    ["from", TokenType.From],
    ["as", TokenType.As],
    ["of", TokenType.Of],
    ["in", TokenType.In],
    ["try", TokenType.Try],
    ["catch", TokenType.Catch],
    ["finally", TokenType.Finally],
    ["throw", TokenType.Throw],
    ["switch", TokenType.Switch],
    ["case", TokenType.Case],
    ["default", TokenType.Default],
    ["break", TokenType.Break],
    ["continue", TokenType.Continue],
    ["async", TokenType.Async],
    ["await", TokenType.Await],
    ["yield", TokenType.Yield],
    ["type", TokenType.Type],
    ["interface", TokenType.Interface],
    ["enum", TokenType.Enum],
    ["instanceof", TokenType.Instanceof],
    ["typeof", TokenType.Typeof],
    ["void", TokenType.Void],
    ["null", TokenType.Null],
    ["undefined", TokenType.Undefined],
    ["true", TokenType.True],
    ["false", TokenType.False],
    ["static", TokenType.Static],
    ["implements", TokenType.Implements],
  ];

  for (const [word, expected] of keywords) {
    test(`${word} → ${TokenType[expected]}`, () => {
      expect(tokType(word)).toBe(expected);
    });
  }

  test("toString is NOT a keyword", () => {
    expect(tokType("toString")).toBe(TokenType.Identifier);
  });

  test("hasOwnProperty is NOT a keyword", () => {
    expect(tokType("hasOwnProperty")).toBe(TokenType.Identifier);
  });
});

// ─── Identifiers ─────────────────────────────────────────────────────────────

describe("Lexer - Identifiers", () => {
  test("simple identifier", () => {
    const t = tok("foo");
    expect(t.type).toBe(TokenType.Identifier);
    expect(t.value).toBe("foo");
  });

  test("identifier with underscore", () => {
    expect(tok("_private").value).toBe("_private");
  });

  test("identifier with dollar sign", () => {
    expect(tok("$jquery").value).toBe("$jquery");
  });

  test("identifier with numbers", () => {
    expect(tok("item123").value).toBe("item123");
  });

  test("identifier starting with number is number token", () => {
    expect(tokType("123abc")).toBe(TokenType.Number);
  });
});

// ─── Numbers ─────────────────────────────────────────────────────────────────

describe("Lexer - Numbers", () => {
  test("integer", () => {
    const t = tok("42");
    expect(t.type).toBe(TokenType.Number);
    expect(t.value).toBe("42");
  });

  test("float", () => {
    expect(tok("3.14").value).toBe("3.14");
  });

  test("hexadecimal", () => {
    expect(tok("0xFF").value).toBe("0xFF");
  });

  test("binary", () => {
    expect(tok("0b1010").value).toBe("0b1010");
  });

  test("octal", () => {
    expect(tok("0o777").value).toBe("0o777");
  });

  test("scientific notation", () => {
    expect(tok("1e10").value).toBe("1e10");
    expect(tok("1.5e-3").value).toBe("1.5e-3");
  });
});

// ─── Strings ──────────────────────────────────────────────────────────────────

describe("Lexer - Strings", () => {
  test("double-quoted string", () => {
    const t = tok('"hello"');
    expect(t.type).toBe(TokenType.String);
    expect(t.value).toBe('"hello"');
  });

  test("single-quoted string", () => {
    const t = tok("'hello'");
    expect(t.type).toBe(TokenType.String);
    expect(t.value).toBe("'hello'");
  });

  test("string with escape sequences", () => {
    const t = tok('"hello\\nworld"');
    expect(t.value).toBe('"hello\\nworld"');
  });

  test("string with unicode escape", () => {
    const t = tok('"\\u0041"');
    expect(t.value).toBe('"\\u0041"');
  });

  test("empty string", () => {
    const t = tok('""');
    expect(t.type).toBe(TokenType.String);
    expect(t.value).toBe('""');
  });
});

// ─── Template Literals ────────────────────────────────────────────────────────

describe("Lexer - Template Literals", () => {
  test("simple template literal", () => {
    const tokens = lex("`hello`");
    expect(tokens[0]!.type).toBe(TokenType.TemplateFull);
    expect(tokens[0]!.value).toBe("hello");
  });

  test("template literal with expression", () => {
    const tokens = lex("`hello ${name} world`");
    expect(tokens[0]!.type).toBe(TokenType.TemplateHead);
    expect(tokens[0]!.value).toBe("hello ");
  });

  test("template literal with multiple expressions", () => {
    const tokens = lex("`${a} and ${b}`");
    expect(tokens[0]!.type).toBe(TokenType.TemplateHead);
  });
});

// ─── Operators ────────────────────────────────────────────────────────────────

describe("Lexer - Operators", () => {
  const operators: [string, TokenType][] = [
    ["+", TokenType.Plus],
    ["-", TokenType.Minus],
    ["*", TokenType.Star],
    ["/", TokenType.Slash],
    ["%", TokenType.Percent],
    ["**", TokenType.StarStar],
    ["++", TokenType.PlusPlus],
    ["--", TokenType.MinusMinus],
    ["===", TokenType.EqualsEqualsEquals],
    ["!==", TokenType.NotEqualsEquals],
    ["==", TokenType.EqualsEquals],
    ["!=", TokenType.NotEquals],
    ["<", TokenType.LessThan],
    [">", TokenType.GreaterThan],
    ["<=", TokenType.LessEqual],
    [">=", TokenType.GreaterEqual],
    ["&&", TokenType.AmpersandAmpersand],
    ["||", TokenType.PipePipe],
    ["!", TokenType.Bang],
    ["&", TokenType.Ampersand],
    ["|", TokenType.Pipe],
    ["^", TokenType.Caret],
    ["~", TokenType.Tilde],
    ["<<", TokenType.LeftShift],
    [">>", TokenType.RightShift],
    ["=", TokenType.Equals],
    ["+=", TokenType.PlusEquals],
    ["-=", TokenType.MinusEquals],
    ["*=", TokenType.StarEquals],
    ["/=", TokenType.SlashEquals],
    ["%=", TokenType.PercentEquals],
    ["=>", TokenType.Arrow],
    ["?.", TokenType.QuestionDot],
    ["??", TokenType.QuestionQuestion],
    ["...", TokenType.DotDotDot],
    ["?", TokenType.Question],
  ];

  for (const [op, expected] of operators) {
    test(`${op} → ${TokenType[expected]}`, () => {
      expect(tokType(op)).toBe(expected);
    });
  }
});

// ─── Punctuation ──────────────────────────────────────────────────────────────

describe("Lexer - Punctuation", () => {
  const punctuation: [string, TokenType][] = [
    ["(", TokenType.LParen],
    [")", TokenType.RParen],
    ["{", TokenType.LBrace],
    ["}", TokenType.RBrace],
    ["[", TokenType.LBracket],
    ["]", TokenType.RBracket],
    [",", TokenType.Comma],
    [".", TokenType.Dot],
    [";", TokenType.Semicolon],
    [":", TokenType.Colon],
  ];

  for (const [p, expected] of punctuation) {
    test(`${p} → ${TokenType[expected]}`, () => {
      expect(tokType(p)).toBe(expected);
    });
  }
});

// ─── Whitespace & Comments ────────────────────────────────────────────────────

describe("Lexer - Whitespace & Comments", () => {
  test("whitespace is skipped", () => {
    const tokens = lex("  const  x  =  1  ");
    expect(tokens.length).toBe(5);
    expect(tokens[0]!.type).toBe(TokenType.Const);
    expect(tokens[1]!.type).toBe(TokenType.Identifier);
  });

  test("single-line comment is skipped", () => {
    const tokens = lex("const x = 1 // comment\nconst y = 2");
    expect(tokens.filter(t => t.type === TokenType.Const).length).toBe(2);
  });

  test("multi-line comment is skipped", () => {
    const tokens = lex("const x = 1 /* ignored */ + 2");
    const types = tokens.map(t => t.type);
    expect(types).toContain(TokenType.Plus);
  });
});

// ─── Position Tracking ───────────────────────────────────────────────────────

describe("Lexer - Position Tracking", () => {
  test("tracks line numbers", () => {
    const tokens = lex("const x\nconst y");
    expect(tokens[0]!.line).toBe(1);
    expect(tokens[2]!.line).toBe(2);
  });

  test("EOF token is present", () => {
    const tokens = lex("42");
    expect(tokens[tokens.length - 1]!.type).toBe(TokenType.EOF);
  });
});

// ─── Complex Expressions ──────────────────────────────────────────────────────

describe("Lexer - Complex Expressions", () => {
  test("const declaration", () => {
    const tokens = lex("const x: number = 10");
    const types = tokens.map(t => t.type);
    expect(types).toEqual([
      TokenType.Const,
      TokenType.Identifier,
      TokenType.Colon,
      TokenType.Identifier,
      TokenType.Equals,
      TokenType.Number,
      TokenType.EOF,
    ]);
  });

  test("arrow function", () => {
    const tokens = lex("(x) => x * 2");
    const types = tokens.map(t => t.type);
    expect(types).toContain(TokenType.Arrow);
  });

  test("spread in array", () => {
    const tokens = lex("[...arr]");
    const types = tokens.map(t => t.type);
    expect(types).toContain(TokenType.DotDotDot);
  });

  test("nullish coalescing", () => {
    const tokens = lex("x ?? y");
    expect(tokens[1]!.type).toBe(TokenType.QuestionQuestion);
  });
});
