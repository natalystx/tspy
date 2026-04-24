import { TokenType, type Token, getKeywordType } from "./tokens";

export class Lexer {
  private source: string;
  private pos: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];
  private templateDepth: number = 0;

  constructor(source: string) {
    this.source = source;
  }

  tokenize(): Token[] {
    while (this.pos < this.source.length) {
      this.skipWhitespaceAndComments();
      if (this.pos >= this.source.length) break;

      const ch = this.source[this.pos]!;

      if (ch === "`") {
        this.readTemplateLiteral();
      } else if (ch === '"' || ch === "'") {
        this.readString();
      } else if (ch >= "0" && ch <= "9") {
        this.readNumber();
      } else if (this.isIdentifierStart(ch)) {
        this.readIdentifier();
      } else {
        this.readPunctuation();
      }
    }

    this.tokens.push({
      type: TokenType.EOF,
      value: "",
      line: this.line,
      column: this.column,
    });

    return this.tokens;
  }

  private peek(offset: number = 0): string {
    return this.source[this.pos + offset] ?? "";
  }

  private advance(): string {
    const ch = this.source[this.pos]!;
    this.pos++;
    if (ch === "\n") {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    return ch;
  }

  private skipWhitespaceAndComments(): void {
    while (this.pos < this.source.length) {
      const ch = this.source[this.pos]!;

      if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
        this.advance();
      } else if (ch === "/" && this.source[this.pos + 1] === "/") {
        while (
          this.pos < this.source.length &&
          this.source[this.pos] !== "\n"
        ) {
          this.advance();
        }
      } else if (ch === "/" && this.source[this.pos + 1] === "*") {
        this.advance();
        this.advance();
        while (this.pos < this.source.length - 1) {
          if (
            this.source[this.pos] === "*" &&
            this.source[this.pos + 1] === "/"
          ) {
            this.advance();
            this.advance();
            break;
          }
          this.advance();
        }
      } else {
        break;
      }
    }
  }

  private isIdentifierStart(ch: string): boolean {
    return (
      (ch >= "a" && ch <= "z") ||
      (ch >= "A" && ch <= "Z") ||
      ch === "_" ||
      ch === "$"
    );
  }

  private isIdentifierPart(ch: string): boolean {
    return this.isIdentifierStart(ch) || (ch >= "0" && ch <= "9");
  }

  private readIdentifier(): void {
    const startLine = this.line;
    const startCol = this.column;
    let value = "";

    while (
      this.pos < this.source.length &&
      this.isIdentifierPart(this.source[this.pos]!)
    ) {
      value += this.advance();
    }

    const keywordType = getKeywordType(value);
    this.tokens.push({
      type: keywordType ?? TokenType.Identifier,
      value,
      line: startLine,
      column: startCol,
    });
  }

  private readNumber(): void {
    const startLine = this.line;
    const startCol = this.column;
    let value = "";

    if (
      this.source[this.pos] === "0" &&
      (this.peek(1) === "x" || this.peek(1) === "X")
    ) {
      value += this.advance();
      value += this.advance();
      while (
        this.pos < this.source.length &&
        this.isHexDigit(this.source[this.pos]!)
      ) {
        value += this.advance();
      }
    } else if (
      this.source[this.pos] === "0" &&
      (this.peek(1) === "b" || this.peek(1) === "B")
    ) {
      value += this.advance();
      value += this.advance();
      while (
        this.pos < this.source.length &&
        (this.source[this.pos] === "0" || this.source[this.pos] === "1")
      ) {
        value += this.advance();
      }
    } else if (
      this.source[this.pos] === "0" &&
      (this.peek(1) === "o" || this.peek(1) === "O")
    ) {
      value += this.advance();
      value += this.advance();
      while (
        this.pos < this.source.length &&
        this.isOctalDigit(this.source[this.pos]!)
      ) {
        value += this.advance();
      }
    } else {
      while (
        this.pos < this.source.length &&
        this.isDigit(this.source[this.pos]!)
      ) {
        value += this.advance();
      }
      if (
        this.pos < this.source.length &&
        this.source[this.pos] === "." &&
        this.isDigit(this.peek(1))
      ) {
        value += this.advance();
        while (
          this.pos < this.source.length &&
          this.isDigit(this.source[this.pos]!)
        ) {
          value += this.advance();
        }
      }
      if (
        this.pos < this.source.length &&
        (this.source[this.pos] === "e" || this.source[this.pos] === "E")
      ) {
        value += this.advance();
        if (
          this.pos < this.source.length &&
          (this.source[this.pos] === "+" || this.source[this.pos] === "-")
        ) {
          value += this.advance();
        }
        while (
          this.pos < this.source.length &&
          this.isDigit(this.source[this.pos]!)
        ) {
          value += this.advance();
        }
      }
    }

    this.tokens.push({
      type: TokenType.Number,
      value,
      line: startLine,
      column: startCol,
    });
  }

  private readString(): void {
    const startLine = this.line;
    const startCol = this.column;
    const quote = this.advance();
    let value = quote;

    while (this.pos < this.source.length) {
      const ch = this.source[this.pos]!;
      if (ch === "\\") {
        value += this.advance();
        if (this.pos < this.source.length) {
          value += this.advance();
        }
      } else if (ch === quote) {
        value += this.advance();
        break;
      } else {
        value += this.advance();
      }
    }

    this.tokens.push({
      type: TokenType.String,
      value,
      line: startLine,
      column: startCol,
    });
  }

  private readTemplateLiteral(): void {
    const startLine = this.line;
    const startCol = this.column;
    this.advance();

    let value = "";
    let hasExpressions = false;

    while (this.pos < this.source.length) {
      const ch = this.source[this.pos]!;

      if (ch === "\\") {
        value += this.advance();
        if (this.pos < this.source.length) {
          value += this.advance();
        }
      } else if (ch === "$" && this.peek(1) === "{") {
        hasExpressions = true;
        this.tokens.push({
          type: TokenType.TemplateHead,
          value,
          line: startLine,
          column: startCol,
        });

        this.advance();
        this.advance();
        this.templateDepth++;

        while (this.templateDepth > 0 && this.pos < this.source.length) {
          this.skipWhitespaceAndComments();
          if (this.pos >= this.source.length) break;

          if (this.source[this.pos] === "}" && this.templateDepth > 0) {
            this.advance();
            this.templateDepth--;

            const midValue = "";
            const midLine = this.line;
            const midCol = this.column;

            let afterValue = "";
            let foundEnd = false;

            while (this.pos < this.source.length) {
              const c = this.source[this.pos]!;
              if (c === "\\") {
                afterValue += this.advance();
                if (this.pos < this.source.length) {
                  afterValue += this.advance();
                }
              } else if (c === "$" && this.peek(1) === "{") {
                this.tokens.push({
                  type: TokenType.TemplateMiddle,
                  value: afterValue,
                  line: midLine,
                  column: midCol,
                });
                this.advance();
                this.advance();
                this.templateDepth++;
                break;
              } else if (c === "`") {
                this.advance();
                this.tokens.push({
                  type: TokenType.TemplateTail,
                  value: afterValue,
                  line: midLine,
                  column: midCol,
                });
                foundEnd = true;
                break;
              } else {
                afterValue += this.advance();
              }
            }

            if (foundEnd) {
              return;
            }
          } else if (this.source[this.pos] === "`") {
            this.advance();
            this.templateDepth--;
          } else {
            this.tokenizeOne();
          }
        }
        return;
      } else if (ch === "`") {
        this.advance();
        this.tokens.push({
          type: TokenType.TemplateFull,
          value,
          line: startLine,
          column: startCol,
        });
        return;
      } else {
        value += this.advance();
      }
    }
  }

  private tokenizeOne(): void {
    this.skipWhitespaceAndComments();
    if (this.pos >= this.source.length) return;

    const ch = this.source[this.pos]!;

    if (ch === "`") {
      this.readTemplateLiteral();
    } else if (ch === '"' || ch === "'") {
      this.readString();
    } else if (ch >= "0" && ch <= "9") {
      this.readNumber();
    } else if (this.isIdentifierStart(ch)) {
      this.readIdentifier();
    } else {
      this.readPunctuation();
    }
  }

  private readPunctuation(): void {
    const startLine = this.line;
    const startCol = this.column;
    const ch = this.source[this.pos]!;
    const next = this.peek(1);

    const threeChar: Record<string, TokenType> = {
      "===": TokenType.EqualsEqualsEquals,
      "!==": TokenType.NotEqualsEquals,
      ">>>": TokenType.UnsignedRightShift,
      "**=": TokenType.StarStarEquals,
      "<<=": TokenType.LeftShift,
      ">>=": TokenType.RightShift,
      "...": TokenType.DotDotDot,
    };

    const twoChar: Record<string, TokenType> = {
      "==": TokenType.EqualsEquals,
      "!=": TokenType.NotEquals,
      "<=": TokenType.LessEqual,
      ">=": TokenType.GreaterEqual,
      "&&": TokenType.AmpersandAmpersand,
      "||": TokenType.PipePipe,
      "<<": TokenType.LeftShift,
      ">>": TokenType.RightShift,
      "++": TokenType.PlusPlus,
      "--": TokenType.MinusMinus,
      "**": TokenType.StarStar,
      "+=": TokenType.PlusEquals,
      "-=": TokenType.MinusEquals,
      "*=": TokenType.StarEquals,
      "/=": TokenType.SlashEquals,
      "%=": TokenType.PercentEquals,
      "=>": TokenType.Arrow,
      "?.": TokenType.QuestionDot,
      "??": TokenType.QuestionQuestion,
    };

    const three = ch + next + this.peek(2);
    if (threeChar[three]) {
      this.advance();
      this.advance();
      this.advance();
      this.tokens.push({
        type: threeChar[three],
        value: three,
        line: startLine,
        column: startCol,
      });
      return;
    }

    const two = ch + next;
    if (twoChar[two]) {
      this.advance();
      this.advance();
      this.tokens.push({
        type: twoChar[two],
        value: two,
        line: startLine,
        column: startCol,
      });
      return;
    }

    const oneChar: Record<string, TokenType> = {
      "+": TokenType.Plus,
      "-": TokenType.Minus,
      "*": TokenType.Star,
      "/": TokenType.Slash,
      "%": TokenType.Percent,
      "!": TokenType.Bang,
      "&": TokenType.Ampersand,
      "|": TokenType.Pipe,
      "^": TokenType.Caret,
      "~": TokenType.Tilde,
      "<": TokenType.LessThan,
      ">": TokenType.GreaterThan,
      "=": TokenType.Equals,
      "?": TokenType.Question,
      "(": TokenType.LParen,
      ")": TokenType.RParen,
      "{": TokenType.LBrace,
      "}": TokenType.RBrace,
      "[": TokenType.LBracket,
      "]": TokenType.RBracket,
      ",": TokenType.Comma,
      ".": TokenType.Dot,
      ";": TokenType.Semicolon,
      ":": TokenType.Colon,
    };

    if (oneChar[ch]) {
      this.advance();
      this.tokens.push({
        type: oneChar[ch],
        value: ch,
        line: startLine,
        column: startCol,
      });
      return;
    }

    this.advance();
    this.tokens.push({
      type: TokenType.Identifier,
      value: ch,
      line: startLine,
      column: startCol,
    });
  }

  private isDigit(ch: string): boolean {
    return ch >= "0" && ch <= "9";
  }

  private isHexDigit(ch: string): boolean {
    return (
      this.isDigit(ch) || (ch >= "a" && ch <= "f") || (ch >= "A" && ch <= "F")
    );
  }

  private isOctalDigit(ch: string): boolean {
    return ch >= "0" && ch <= "7";
  }
}

export function lex(source: string): Token[] {
  const lexer = new Lexer(source);
  return lexer.tokenize();
}
