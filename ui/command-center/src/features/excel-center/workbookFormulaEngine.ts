import ExcelJS from "exceljs";

type Scalar = string | number | boolean | Date | null;

interface FormulaRange {
    __range: true;
    values: Scalar[];
    spillRows?: number;
    spillColumns?: number;
}

const sequenceSpills = new WeakMap<ExcelJS.Worksheet, Map<string, Scalar>>();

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
            ["cell", /^(?:(?:\x27[^\x27]+\x27|[A-Za-z0-9_ .]+)!)?\$?[A-Za-z]{1,3}\$?\d+/],
            ["number", /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/],
            ["string", /^"(?:[^"]|"")*"/],
            ["name", /^[A-Za-z_][A-Za-z0-9_.]*/],
            ["operator", /^(?:<=|>=|<>|[+\-*/^=<>(),;:{}])/]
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

    private getCell: (address: string, sheetName?: string) => Scalar;
    private getRange: (start: string, end: string, sheetName?: string) => Scalar[];
    private currentRow: number;

    constructor(
        formula: string,
        getCell: (address: string, sheetName?: string) => Scalar,
        getRange: (start: string, end: string, sheetName?: string) => Scalar[],
        currentRow: number
    ) {
        this.tokens = tokenize(formula);
        this.getCell = getCell;
        this.getRange = getRange;
        this.currentRow = currentRow;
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
    ): FormulaValue {
        const leftValues = isRange(left) ? left.values : [this.asScalar(left)];
        const rightValues = isRange(right) ? right.values : [this.asScalar(right)];
        const length = Math.max(leftValues.length, rightValues.length);
        if (
            (leftValues.length !== 1 && leftValues.length !== length) ||
            (rightValues.length !== 1 && rightValues.length !== length)
        ) {
            throw new FormulaError("#VALUE!");
        }

        const calculateScalar = (leftValue: Scalar, rightValue: Scalar): number => {
            const a = scalarNumber(leftValue);
            const b = scalarNumber(rightValue);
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
        };

        const results = Array.from({ length }, (_, index) =>
            calculateScalar(
                leftValues[leftValues.length === 1 ? 0 : index],
                rightValues[rightValues.length === 1 ? 0 : index]
            )
        );

        return isRange(left) || isRange(right)
            ? { __range: true, values: results }
            : results[0];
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

        if (token.text === "{") {
            const arrayValues: Scalar[] = [];
            if (!this.accept("}")) {
                do {
                    const value = this.parseComparison();
                    arrayValues.push(...flatten([value]));
                    if (this.accept("}")) break;
                    if (!this.accept(",") && !this.accept(";")) {
                        throw new FormulaError("#VALUE!");
                    }
                } while (true);
            }
            return { __range: true, values: arrayValues };
        }

        if (token.text === "(") {
            const value = this.parseComparison();

            if (!this.accept(")")) {
                throw new FormulaError("#VALUE!");
            }

            return value;
        }

        if (token.kind === "cell") {
            const splitReference = (reference: string) => {
                const separator = reference.lastIndexOf("!");
                if (separator < 0) return { sheetName: undefined, address: reference };
                const rawSheetName = reference.slice(0, separator);
                const sheetName = rawSheetName.startsWith("'")
                    ? rawSheetName.slice(1, -1).replace(/''/g, "'")
                    : rawSheetName;
                return { sheetName, address: reference.slice(separator + 1) };
            };
            const start = splitReference(token.text);
            if (this.accept(":")) {
                const end = this.take();
                if (end.kind !== "cell") throw new FormulaError("#REF!");
                const endReference = splitReference(end.text);
                return {
                    __range: true,
                    values: this.getRange(start.address, endReference.address, start.sheetName ?? endReference.sheetName)
                };
            }
            return this.getCell(start.address, start.sheetName);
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
    ): FormulaValue {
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

            case "COUNTA":
                return values.filter(value => value !== null && value !== "").length;

            case "ROW":
                if (args.length > 1) throw new FormulaError("#VALUE!");
                return this.currentRow;

            case "SEQUENCE":
            case "_XLFN.SEQUENCE": {
                if (args.length < 1 || args.length > 4) throw new FormulaError("#VALUE!");
                const rows = scalarNumber(this.asScalar(args[0]));
                const columns = args.length >= 2 ? scalarNumber(this.asScalar(args[1])) : 1;
                const start = args.length >= 3 ? scalarNumber(this.asScalar(args[2])) : 1;
                const step = args.length >= 4 ? scalarNumber(this.asScalar(args[3])) : 1;
                if (
                    !Number.isInteger(rows) || !Number.isInteger(columns) ||
                    rows < 1 || columns < 1 || rows * columns > 10000
                ) throw new FormulaError("#VALUE!");
                const sequence = Array.from(
                    { length: rows * columns },
                    (_, index) => start + index * step
                );
                return {
                    __range: true,
                    values: sequence,
                    spillRows: rows,
                    spillColumns: columns
                };
            }

            case "COUNTIFS": {
                if (args.length < 2 || args.length % 2 !== 0) throw new FormulaError("#VALUE!");
                const ranges: Scalar[][] = [];
                const criteria: Scalar[][] = [];
                let hasArrayCriteria = false;
                for (let index = 0; index < args.length; index += 2) {
                    if (!isRange(args[index])) throw new FormulaError("#VALUE!");
                    ranges.push((args[index] as FormulaRange).values);
                    const criterion = args[index + 1];
                    if (isRange(criterion)) {
                        criteria.push(criterion.values);
                        hasArrayCriteria = true;
                    } else {
                        criteria.push([this.asScalar(criterion)]);
                    }
                }
                const length = ranges[0]?.length ?? 0;
                if (ranges.some(range => range.length !== length)) throw new FormulaError("#VALUE!");
                const criteriaCount = Math.max(...criteria.map(items => items.length));
                if (criteria.some(items => items.length !== 1 && items.length !== criteriaCount)) {
                    throw new FormulaError("#VALUE!");
                }
                const matches = (candidate: Scalar, criterion: Scalar): boolean => {
                    const raw = criterion === null ? "" : String(criterion);
                    const match = /^(<=|>=|<>|=|<|>)(.*)$/.exec(raw);
                    const operator = match?.[1] ?? "=";
                    const expected = (match ? match[2] : raw).trim();
                    const actual = candidate === null ? "" : candidate;
                    const expectedNumber = expected !== "" ? Number(expected) : NaN;
                    const actualNumber = typeof actual === "number" ? actual :
                        (typeof actual === "string" && actual.trim() !== "" ? Number(actual) : NaN);
                    const comparison = Number.isFinite(expectedNumber) && Number.isFinite(actualNumber)
                        ? actualNumber - expectedNumber
                        : String(actual).localeCompare(expected, undefined, { sensitivity: "base" });
                    switch (operator) {
                        case "=": return comparison === 0;
                        case "<>": return comparison !== 0;
                        case "<": return comparison < 0;
                        case ">": return comparison > 0;
                        case "<=": return comparison <= 0;
                        case ">=": return comparison >= 0;
                        default: return false;
                    }
                };
                const counts: Scalar[] = [];
                for (let criterionIndex = 0; criterionIndex < criteriaCount; criterionIndex++) {
                    let count = 0;
                    for (let row = 0; row < length; row++) {
                        if (ranges.every((range, index) => {
                            const items = criteria[index];
                            const criterion = items.length === 1 ? items[0] : items[criterionIndex];
                            return matches(range[row], criterion);
                        })) count++;
                    }
                    counts.push(count);
                }
                return hasArrayCriteria ? { __range: true, values: counts } : counts[0] ?? 0;
            }

            case "ROUND":
            case "ROUNDUP": {
                if (args.length < 1 || args.length > 2) throw new FormulaError("#VALUE!");
                const number = scalarNumber(this.asScalar(args[0]));
                const digits = args.length === 2 ? scalarNumber(this.asScalar(args[1])) : 0;
                const factor = Math.pow(10, digits);
                if (!Number.isFinite(factor) || factor === 0) throw new FormulaError("#NUM!");
                const scaled = number * factor;
                const rounded = name === "ROUNDUP"
                    ? Math.sign(scaled) * Math.ceil(Math.abs(scaled) - 1e-10)
                    : Math.sign(scaled) * Math.round(Math.abs(scaled) + 1e-10);
                return rounded / factor;
            }

            case "UNICHAR":
            case "_XLFN.UNICHAR": {
                const code = scalarNumber(this.asScalar(args[0]));
                if (code < 1 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) throw new FormulaError("#VALUE!");
                return String.fromCodePoint(code);
            }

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
    worksheet: ExcelJS.Worksheet,
    workbook?: ExcelJS.Workbook
): void {
    const cache = new Map<string, Scalar>();
    const visiting = new Set<string>();
    const previousSpills = sequenceSpills.get(worksheet) ?? new Map<string, Scalar>();

    // Remove only values written by the previous SEQUENCE calculation.
    // If a user has edited one of those cells since then, preserve their edit.
    for (const [address, previousValue] of previousSpills) {
        const spillCell = worksheet.getCell(address);
        if (Object.is(spillCell.value, previousValue)) {
            spillCell.value = null;
        }
    }
    previousSpills.clear();
    sequenceSpills.set(worksheet, previousSpills);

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
        let pendingSpill: FormulaRange | null = null;

        try {
            const parser = new FormulaParser(
                value.formula,
                (address, referencedSheetName) => {
                    const targetSheet = referencedSheetName ? workbook?.getWorksheet(referencedSheetName) : worksheet;
                    if (!targetSheet) throw new FormulaError("#REF!");
                    const coordinates = cellCoordinates(address);
                    const referencedCell = targetSheet.getCell(coordinates.row, coordinates.column);
                    const referencedValue = referencedCell.value;
                    if (targetSheet === worksheet) return evaluateCell(coordinates.row, coordinates.column);
                    if (isFormulaObject(referencedValue)) return (referencedValue.result ?? "") as Scalar;
                    return referencedValue as Scalar;
                },
                (start, end, referencedSheetName) => {
                    const targetSheet = referencedSheetName ? workbook?.getWorksheet(referencedSheetName) : worksheet;
                    if (!targetSheet) throw new FormulaError("#REF!");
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
                            const referencedCell = targetSheet.getCell(r, c);
                            const referencedValue = referencedCell.value;
                            rangeValues.push(targetSheet === worksheet
                                ? evaluateCell(r, c)
                                : isFormulaObject(referencedValue)
                                    ? (referencedValue.result ?? "") as Scalar
                                    : referencedValue as Scalar);
                        }
                    }

                    return rangeValues;
                },
                row
            );

            const calculated = parser.parse();

            if (isRange(calculated)) {
                if (
                    !calculated.spillRows ||
                    !calculated.spillColumns ||
                    calculated.values.length !== calculated.spillRows * calculated.spillColumns
                ) {
                    throw new FormulaError("#VALUE!");
                }

                pendingSpill = calculated;
                result = calculated.values[0] ?? "";
            } else {
                result = calculated ?? "";
            }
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

        if (pendingSpill) {
            const spillRows = pendingSpill.spillRows!;
            const spillColumns = pendingSpill.spillColumns!;
            let blocked = false;

            for (let rowOffset = 0; rowOffset < spillRows; rowOffset++) {
                for (let columnOffset = 0; columnOffset < spillColumns; columnOffset++) {
                    if (rowOffset === 0 && columnOffset === 0) continue;
                    const target = worksheet.getCell(row + rowOffset, column + columnOffset);
                    const targetValue = target.value;
                    if (targetValue !== null && targetValue !== undefined && targetValue !== "") {
                        blocked = true;
                        break;
                    }
                }
                if (blocked) break;
            }

            if (blocked) {
                result = "#SPILL!";
                cache.set(key, result);
                cell.value = {
                    ...(value as FormulaCellObject),
                    result
                } as ExcelJS.CellValue;
                return result;
            }

            let index = 0;
            for (let rowOffset = 0; rowOffset < spillRows; rowOffset++) {
                for (let columnOffset = 0; columnOffset < spillColumns; columnOffset++) {
                    const spillValue = pendingSpill.values[index++];
                    if (rowOffset === 0 && columnOffset === 0) continue;
                    const target = worksheet.getCell(row + rowOffset, column + columnOffset);
                    target.value = spillValue;
                    previousSpills.set(target.address, spillValue);
                }
            }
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
