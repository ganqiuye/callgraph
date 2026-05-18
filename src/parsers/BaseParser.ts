import { Symbol } from '../models/Symbol';

export interface ParseResult {
  symbol: Symbol;
  callees: Symbol[];
}

export interface BaseParser {
  readonly name: string;
  readonly isAvailable: boolean;
  
  /**
   * Parse a file and extract function calls from the given symbol
   * @param symbol The function to analyze
   * @param depth Maximum call depth to resolve
   * @returns Array of callees (direct children)
   */
  getCallees(symbol: Symbol, depth?: number): Promise<Symbol[]>;
  
  /**
   * Check if this parser can handle the given symbol/file
   */
  canParse(uri: string): boolean;
}

export abstract class AbstractParser implements BaseParser {
  abstract readonly name: string;
  abstract readonly isAvailable: boolean;

  abstract getCallees(symbol: Symbol, depth?: number): Promise<Symbol[]>;

  canParse(uri: string): boolean {
    return uri.endsWith('.c') || uri.endsWith('.cpp') || 
           uri.endsWith('.h') || uri.endsWith('.hpp') ||
           uri.endsWith('.cc') || uri.endsWith('.cxx');
  }
}
