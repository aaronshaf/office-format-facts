type AnyBytes = Uint8Array | Buffer;

interface Buffer extends Uint8Array<ArrayBuffer> {
  toString(encoding?: string, start?: number, end?: number): string;
  writeUInt8(value: number, offset: number): number;
  writeUInt16LE(value: number, offset: number): number;
  writeUInt32LE(value: number, offset: number): number;
  readUInt16LE(offset: number): number;
  readUInt32LE(offset: number): number;
  readInt32LE(offset: number): number;
}

declare const Buffer: {
  from(data: string, encoding?: string): Buffer;
  from(data: AnyBytes): Buffer;
  from(data: ArrayLike<number>): Buffer;
  alloc(size: number): Buffer;
  concat(list: AnyBytes[], totalLength?: number): Buffer;
  isBuffer(obj: unknown): obj is Buffer;
};

declare const process: {
  argv: string[];
  cwd(): string;
  exit(code?: number): never;
};

declare function fetch(
  input: string | URL,
  init?: { headers?: Record<string, string>; signal?: AbortSignal }
): Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}>;

declare namespace AbortSignal {
  function timeout(ms: number): AbortSignal;
}

declare module "node:fs" {
  export interface Dirent {
    name: string;
    isFile(): boolean;
    isDirectory(): boolean;
  }
  export function existsSync(path: string): boolean;
  export function statSync(path: string): { size: number; isFile(): boolean; isDirectory(): boolean };
  export function readdirSync(path: string): string[];
  export function readdirSync(path: string, options: { withFileTypes: true }): Dirent[];
  export function readFileSync(path: string): Buffer;
  export function readFileSync(path: string, encoding: "utf8"): string;
  export function writeFileSync(path: string, data: string | AnyBytes): void;
  export function mkdirSync(path: string, options?: { recursive?: boolean }): void;
  export function rmSync(path: string, options?: { recursive?: boolean; force?: boolean }): void;
  export function unlinkSync(path: string): void;
  export function renameSync(oldPath: string, newPath: string): void;
  export function mkdtempSync(prefix: string): string;
  export function chmodSync(path: string, mode: number): void;
}

declare module "node:path" {
  export const sep: string;
  export function join(...paths: string[]): string;
  export function resolve(...paths: string[]): string;
  export function dirname(p: string): string;
  export function basename(p: string, ext?: string): string;
  export function extname(p: string): string;
  export function relative(from: string, to: string): string;
  export function isAbsolute(p: string): boolean;
}

declare module "node:os" {
  export function tmpdir(): string;
}

declare module "node:url" {
  export function fileURLToPath(url: string): string;
}

declare module "node:crypto" {
  export interface Hash {
    update(data: string | AnyBytes): Hash;
    digest(encoding: "hex"): string;
  }
  export function createHash(algorithm: string): Hash;
}

declare module "node:zlib" {
  export function crc32(data: AnyBytes | string, value?: number): number;
  export function deflateRawSync(data: AnyBytes | string): Buffer;
  export function inflateRawSync(data: AnyBytes): Buffer;
}

declare module "node:child_process" {
  export interface SpawnSyncResult {
    status: number | null;
    stdout: Buffer;
    stderr: Buffer;
    error?: Error;
  }
  export function spawnSync(
    command: string,
    args?: string[],
    options?: {
      cwd?: string;
      stdio?: "inherit" | "pipe" | "ignore";
      timeout?: number;
      input?: string | AnyBytes;
    }
  ): SpawnSyncResult;
  export function execFileSync(
    command: string,
    args?: string[],
    options?: {
      cwd?: string;
      stdio?: "inherit" | "pipe" | "ignore";
      timeout?: number;
    }
  ): Buffer;
}

declare module "node:test" {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void): void;
  export default function test(name: string, fn: () => void): void;
}

declare module "node:assert/strict" {
  const assert: {
    equal(actual: unknown, expected: unknown, message?: string): void;
    notEqual(actual: unknown, expected: unknown, message?: string): void;
    deepEqual(actual: unknown, expected: unknown, message?: string): void;
    throws(fn: () => unknown, error?: unknown, message?: string): void;
    ok(value: unknown, message?: string): asserts value;
  };
  export default assert;
  export const equal: typeof assert.equal;
  export const notEqual: typeof assert.notEqual;
  export const deepEqual: typeof assert.deepEqual;
  export const throws: typeof assert.throws;
  export const ok: typeof assert.ok;
}
