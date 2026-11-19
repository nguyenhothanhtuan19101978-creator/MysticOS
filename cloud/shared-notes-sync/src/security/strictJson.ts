const MAX_JSON_DEPTH = 16;
const MAX_JSON_NODES = 512;

class StrictJsonParser {
  private offset = 0;
  private nodes = 0;

  constructor(private readonly source: string) {}

  parse(): unknown {
    this.skipWhitespace();
    const value = this.parseValue(0);
    this.skipWhitespace();
    if (this.offset !== this.source.length) this.fail("Trailing content");
    return value;
  }

  private fail(message: string): never {
    throw new SyntaxError(`Invalid JSON: ${message} at offset ${this.offset}.`);
  }

  private skipWhitespace(): void {
    while (this.offset < this.source.length && /[\u0020\u0009\u000a\u000d]/.test(this.source[this.offset])) {
      this.offset += 1;
    }
  }

  private countNode(): void {
    this.nodes += 1;
    if (this.nodes > MAX_JSON_NODES) this.fail("JSON structure is too complex");
  }

  private parseValue(depth: number): unknown {
    if (depth > MAX_JSON_DEPTH) this.fail("Maximum nesting depth exceeded");
    this.countNode();
    const character = this.source[this.offset];
    if (character === "{") return this.parseObject(depth + 1);
    if (character === "[") return this.parseArray(depth + 1);
    if (character === '"') return this.parseString();
    if (character === "t" && this.consumeLiteral("true")) return true;
    if (character === "f" && this.consumeLiteral("false")) return false;
    if (character === "n" && this.consumeLiteral("null")) return null;
    if (character === "-" || (character >= "0" && character <= "9")) return this.parseNumber();
    this.fail("Expected a JSON value");
  }

  private consumeLiteral(literal: string): boolean {
    if (this.source.slice(this.offset, this.offset + literal.length) !== literal) return false;
    this.offset += literal.length;
    return true;
  }

  private parseString(): string {
    const start = this.offset;
    this.offset += 1;
    while (this.offset < this.source.length) {
      const code = this.source.charCodeAt(this.offset);
      if (code === 0x22) {
        this.offset += 1;
        try {
          const value = JSON.parse(this.source.slice(start, this.offset)) as string;
          for (let index = 0; index < value.length; index += 1) {
            const unit = value.charCodeAt(index);
            if (unit >= 0xd800 && unit <= 0xdbff) {
              const next = value.charCodeAt(index + 1);
              if (!(next >= 0xdc00 && next <= 0xdfff)) this.fail("Unpaired high surrogate");
              index += 1;
            } else if (unit >= 0xdc00 && unit <= 0xdfff) {
              this.fail("Unpaired low surrogate");
            }
          }
          return value;
        } catch {
          this.fail("Malformed string");
        }
      }
      if (code < 0x20) this.fail("Unescaped control character in string");
      if (code === 0x5c) {
        this.offset += 1;
        if (this.offset >= this.source.length) this.fail("Incomplete escape");
        const escape = this.source[this.offset];
        if (escape === "u") {
          const hex = this.source.slice(this.offset + 1, this.offset + 5);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.fail("Malformed Unicode escape");
          this.offset += 5;
          continue;
        }
        if (!'"\\/bfnrt'.includes(escape)) this.fail("Invalid string escape");
      }
      this.offset += 1;
    }
    this.fail("Unterminated string");
  }

  private parseNumber(): number {
    const rest = this.source.slice(this.offset);
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(rest);
    if (!match) this.fail("Malformed number");
    this.offset += match[0].length;
    const value = Number(match[0]);
    if (!Number.isFinite(value)) this.fail("Number is not finite");
    return value;
  }

  private parseArray(depth: number): unknown[] {
    this.offset += 1;
    this.skipWhitespace();
    const values: unknown[] = [];
    if (this.source[this.offset] === "]") {
      this.offset += 1;
      return values;
    }
    while (true) {
      values.push(this.parseValue(depth));
      this.skipWhitespace();
      const separator = this.source[this.offset];
      if (separator === "]") {
        this.offset += 1;
        return values;
      }
      if (separator !== ",") this.fail("Expected ',' or ']'");
      this.offset += 1;
      this.skipWhitespace();
    }
  }

  private parseObject(depth: number): Record<string, unknown> {
    this.offset += 1;
    this.skipWhitespace();
    const value: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    const keys = new Set<string>();
    if (this.source[this.offset] === "}") {
      this.offset += 1;
      return value;
    }
    while (true) {
      if (this.source[this.offset] !== '"') this.fail("Object keys must be strings");
      const key = this.parseString();
      if (keys.has(key)) this.fail("Duplicate object key");
      keys.add(key);
      this.skipWhitespace();
      if (this.source[this.offset] !== ":") this.fail("Expected ':' after object key");
      this.offset += 1;
      this.skipWhitespace();
      value[key] = this.parseValue(depth);
      this.skipWhitespace();
      const separator = this.source[this.offset];
      if (separator === "}") {
        this.offset += 1;
        return value;
      }
      if (separator !== ",") this.fail("Expected ',' or '}'");
      this.offset += 1;
      this.skipWhitespace();
    }
  }
}

/**
 * Parses JSON while rejecting duplicate keys at every object depth.
 * The caller must enforce a byte limit and decode UTF-8 with fatal=true first.
 */
export function parseStrictJson(source: string): unknown {
  return new StrictJsonParser(source).parse();
}
