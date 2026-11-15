import ExcelJS from "exceljs";

type Scalar = string | number | boolean | Date | null;

interface FormulaRange {
    __range: true;
    values: Scalar[];
}

type FormulaValue = Scalar | FormulaRange;

type TokenKind = "cell" | "number" | "string" | "name" | "operator";

interface Token {
    kind: TokenKind;
    text: string;
}

interface FormulaCellObject {
    formula?: string;
    sharedFormula?: string;
    result?: unknown;
    [key: string]: unknown;
}

class FormulaError extends Error {
    public code: string;

    constructor(code: string) {
        super(code);
        this.code = code;
    }
}

function isFormulaObject(value: unknown): value is FormulaCellObject {
    return (
        typeof value === "object" &&
        value !== null &&
        ("formula" in value || "sharedFormula" in value)
    );
}

function isRange(value: FormulaValue): value is FormulaRange {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        "__range" in value
    );
}

function tokenize(formula: string): Token[] {
    const tokens: Token[] = [];
    let remaining = formula.trim().replace(/^=/, "");

    while (remaining.length > 0) {
        if (/^\s+/.test(remaining)) {
            remaining = remaining.replace(/^\s+/, "");
            continue;
        }

        const patterns: Array<[TokenKind, RegExp]> = [
            ["cell", /^\$?[A-Za-z]{1,3}\$?\d+/],
            ["number", /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/],
            ["string", /^"(?:[^"]|"")*"/],
            ["name", /^[A-Za-z_][A-Za-z0-9_.]*/],
            ["operator", /^(?:<=|>=|<>|[+\-*/^=<>(),;:])/]
        ];

        let matched = false;

        for (const [kind, pattern] of patterns) {
            const match = pattern.exec(remaining);

            if (!match) continue;

            tokens.push({ kind, text: match[0] });
            remaining = remaining.slice(match[0].length);
            matched = true;
            break;
        }

        if (!matched) {
            throw new FormulaError("#VALUE!");
        }
    }

    return tokens;
}

function cellCoordinates(address: string): {
    row: number;
    column: number;
} {
    const match = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(address);

    if (!match) {
        throw new FormulaError("#REF!");
    }

    let column = 0;

    for (const character of match[1].toUpperCase()) {
        column =
            column * 26 +
            character.charCodeAt(0) -
            64;
    }

    return {
        row: Number(match[2]),
        column
    };
}

function scalarNumber(value: Scalar): number {
    if (value === null || value === "") return 0;

    if (typeof value === "boolean") {
        return value ? 1 : 0;
    }

    if (value instanceof Date) {
        return value.getTime();
    }

    const result = Number(value);

    if (!Number.isFinite(result)) {
        throw new FormulaError("#VALUE!");
    }

    return result;
}

function flatten(values: FormulaValue[]): Scalar[] {
    return values.flatMap(value =>
        isRange(value) ? value.values : [value]
    );
}

function truthy(value: Scalar): boolean {
    if (value === null || value === "") return false;
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value !== 0;

    return String(value).length > 0;
}

class FormulaParser {
    private tokens: Token[];
    private position = 0;

    private getCell: (address: string) => Scalar;
private getRange: (start: string, end: string) => Scalar[];

constructor(
    formula: string,
    getCell: (address: string) => Scalar,
    getRange: (start: string, end: string) => Scalar[]
) {
    this.tokens = tokenize(formula);
    this.getCell = getCell;
    this.getRange = getRange;
}

    private peek(): Token | undefined {
        return this.tokens[this.position];
    }

    private take(): Token {
        const token = this.peek();

        if (!token) {
            throw new FormulaError("#VALUE!");
        }

        this.position++;
        return token;
    }

    private accept(operator: string): boolean {
        if (this.peek()?.text !== operator) return false;

        this.position++;
        return true;
    }

    parse(): FormulaValue {
        const result = this.parseComparison();

        if (this.position !== this.tokens.length) {
            throw new FormulaError("#VALUE!");
        }

        return result;
    }

    private parseComparison(): FormulaValue {
        let left = this.parseAdditive();

        while (
            ["=", "<>", "<", ">", "<=", ">="].includes(
                this.peek()?.text ?? ""
            )
        ) {
            const operator = this.take().text;
            const right = this.parseAdditive();

            left = this.compare(left, right, operator);
        }

        return left;
    }

    private compare(
        left: FormulaValue,
        right: FormulaValue,
        operator: string
    ): boolean {
        if (isRange(left) || isRange(right)) {
            throw new FormulaError("#VALUE!");
        }

        const a = left ?? "";
        const b = right ?? "";

        let comparison: number;

        const aNumber = Number(a);
        const bNumber = Number(b);

        if (
            a !== "" &&
            b !== "" &&
            Number.isFinite(aNumber) &&
            Number.isFinite(bNumber)
        ) {
            comparison = aNumber - bNumber;
        } else {
            comparison = String(a).localeCompare(
                String(b),
                undefined,
                { sensitivity: "base" }
            );
        }

        switch (operator) {
            case "=": return comparison === 0;
            case "<>": return comparison !== 0;
            case "<": return comparison < 0;
            case ">": return comparison > 0;
            case "<=": return comparison <= 0;
            case ">=": return comparison >= 0;
            default: throw new FormulaError("#VALUE!");
        }
    }

    private parseAdditive(): FormulaValue {
        let left = this.parseMultiplicative();

        while (
            this.peek()?.text === "+" ||
            this.peek()?.text === "-"
        ) {
            const operator = this.take().text;
            const right = this.parseMultiplicative();

            left = this.calculate(left, right, operator);
        }

        return left;
    }

    private parseMultiplicative(): FormulaValue {
        let left = this.parsePower();

        while (
            this.peek()?.text === "*" ||
            this.peek()?.text === "/"
        ) {
            const operator = this.take().text;
            const right = this.parsePower();

            left = this.calculate(left, right, operator);
        }

        return left;
    }

    private parsePower(): FormulaValue {
        let left = this.parseUnary();

        if (this.accept("^")) {
            const right = this.parsePower();
            left = this.calculate(left, right, "^");
        }

        return left;
    }

    private parseUnary(): FormulaValue {
        if (this.accept("+")) {
            return scalarNumber(this.asScalar(this.parseUnary()));
        }

        if (this.accept("-")) {
            return -scalarNumber(this.asScalar(this.parseUnary()));
        }

        return this.parsePrimary();
    }

    private asScalar(value: FormulaValue): Scalar {
        if (isRange(value)) {
            throw new FormulaError("#VALUE!");
        }

        return value;
    }

    private calculate(
        left: FormulaValue,
        right: FormulaValue,
        operator: string
    ): number {
        const a = scalarNumber(this.asScalar(left));
        const b = scalarNumber(this.asScalar(right));

        switch (operator) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            case "/":
                if (b === 0) throw new FormulaError("#DIV/0!");
                return a / b;
            case "^": return Math.pow(a, b);
            default: throw new FormulaError("#VALUE!");
        }
    }

    private parsePrimary(): FormulaValue {
        const token = this.take();

        if (token.kind === "number") {
            return Number(token.text);
        }

        if (token.kind === "string") {
            return token.text
                .slice(1, -1)
                .replace(/""/g, '"');
        }

        if (token.text === "(") {
            const value = this.parseComparison();

            if (!this.accept(")")) {
                throw new FormulaError("#VALUE!");
            }

            return value;
        }

        if (token.kind === "cell") {
            const start = token.text;

            if (this.accept(":")) {
                const end = this.take();

                if (end.kind !== "cell") {
                    throw new FormulaError("#REF!");
                }

                return {
                    __range: true,
                    values: this.getRange(start, end.text)
                };
            }

            return this.getCell(start);
        }

        if (token.kind === "name") {
            const name = token.text.toUpperCase();

            if (name === "TRUE") return true;
            if (name === "FALSE") return false;

            if (!this.accept("(")) {
                throw new FormulaError("#NAME?");
            }

            const args: FormulaValue[] = [];

            if (!this.accept(")")) {
                do {
                    args.push(this.parseComparison());

                    if (this.accept(")")) break;

                    if (
                        !this.accept(",") &&
                        !this.accept(";")
                    ) {
                        throw new FormulaError("#VALUE!");
                    }
                } while (true);
            }

            return this.callFunction(name, args);
        }

        throw new FormulaError("#VALUE!");
    }

    private callFunction(
        name: string,
        args: FormulaValue[]
    ): Scalar {
        const values = flatten(args);

        switch (name) {
            case "SUM":
                return values.reduce<number>(
                (sum, value) => sum + scalarNumber(value),
                0
            );

            case "AVERAGE": {
                const numbers = values
                    .filter(value =>
                        value !== null &&
                        value !== "" &&
                        typeof value !== "boolean"
                    )
                    .map(scalarNumber);

                if (!numbers.length) {
                    throw new FormulaError("#DIV/0!");
                }

                return numbers.reduce((a, b) => a + b, 0) /
                    numbers.length;
            }

            case "MIN": {
                const numbers = values.map(scalarNumber);
                return numbers.length ? Math.min(...numbers) : 0;
            }

            case "MAX": {
                const numbers = values.map(scalarNumber);
                return numbers.length ? Math.max(...numbers) : 0;
            }

            case "COUNT":
                return values.filter(value =>
                    value !== null &&
                    value !== "" &&
                    typeof value !== "boolean" &&
                    Number.isFinite(Number(value))
                ).length;

            case "IF":
                if (args.length < 2 || args.length > 3) {
                    throw new FormulaError("#VALUE!");
                }

                return truthy(this.asScalar(args[0]))
                    ? this.asScalar(args[1])
                    : args.length === 3
                        ? this.asScalar(args[2])
                        : false;

            default:
                throw new FormulaError("#NAME?");
        }
    }
}

export function recalculateWorksheetFormulas(
    worksheet: ExcelJS.Worksheet
): void {
    const cache = new Map<string, Scalar>();
    const visiting = new Set<string>();

    function evaluateCell(
        row: number,
        column: number
    ): Scalar {
        const cell = worksheet.getCell(row, column);
        const key = `${row}:${column}`;
        const value = cell.value;

        if (cache.has(key)) {
            return cache.get(key)!;
        }

        if (!isFormulaObject(value)) {
            const plainValue = value as Scalar;

            if (
                value &&
                typeof value === "object" &&
                "result" in value
            ) {
                return (value.result ?? "") as Scalar;
            }

            return plainValue;
        }

        if (typeof value.formula !== "string") {
            return (value.result ?? "") as Scalar;
        }

        if (visiting.has(key)) {
            return "#CYCLE!";
        }

        visiting.add(key);

        let result: Scalar;
        let calculationSucceeded = false;

        try {
            const parser = new FormulaParser(
                value.formula,
                address => {
                    const coordinates = cellCoordinates(address);

                    return evaluateCell(
                        coordinates.row,
                        coordinates.column
                    );
                },
                (start, end) => {
                    const first = cellCoordinates(start);
                    const last = cellCoordinates(end);

                    const minRow = Math.min(first.row, last.row);
                    const maxRow = Math.max(first.row, last.row);
                    const minColumn = Math.min(
                        first.column,
                        last.column
                    );
                    const maxColumn = Math.max(
                        first.column,
                        last.column
                    );

                    const rangeValues: Scalar[] = [];

                    for (let r = minRow; r <= maxRow; r++) {
                        for (
                            let c = minColumn;
                            c <= maxColumn;
                            c++
                        ) {
                            rangeValues.push(evaluateCell(r, c));
                        }
                    }

                    return rangeValues;
                }
            );

            const calculated = parser.parse();

            if (isRange(calculated)) {
                throw new FormulaError("#VALUE!");
            }

            result = calculated ?? "";
            calculationSucceeded = true;
        } catch (error) {
            // Keep Excel's cached result when this lightweight engine does not
            // support a formula. Replacing a valid cached value with #VALUE!
            // would corrupt the workbook merely by opening it in MysticOS.
            const cachedResult = value.result;

            result =
                cachedResult === null || cachedResult === undefined
                    ? error instanceof FormulaError
                        ? error.code
                        : "#VALUE!"
                    : cachedResult as Scalar;
        }

        visiting.delete(key);
        cache.set(key, result);

        if (calculationSucceeded || value.result === undefined) {
            cell.value = {
                ...(value as FormulaCellObject),
                result
            } as ExcelJS.CellValue;
        }

        return result;
    }

    worksheet.eachRow({ includeEmpty: false }, row => {
        row.eachCell({ includeEmpty: false }, cell => {
            const value = cell.value;

            if (
                isFormulaObject(value) &&
                typeof value.formula === "string"
            ) {
                const coordinates = cellCoordinates(cell.address);

evaluateCell(
    coordinates.row,
    coordinates.column
);
            }
        });
    });
}
