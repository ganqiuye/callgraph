export class Symbol {
  public readonly id: string;

  constructor(
    public readonly name: string,
    public readonly uri: string,
    public readonly line: number,
    public readonly kind: string = 'function',
    public readonly column: number = 0
  ) {
    this.id = `${uri}:${line}:${column}:${name}`;
  }
}
