import * as fs from 'fs';
import { AbstractParser } from './BaseParser';
import { Symbol } from '../models/Symbol';

export class TreeSitterParser extends AbstractParser {
  readonly name = 'tree-sitter';
  readonly isAvailable = true;

  async getCallees(symbol: Symbol): Promise<Symbol[]> {
    try {
      const content = fs.readFileSync(symbol.uri, 'utf-8');
      const lines = content.split('\n');
      
      // Find function definition
      const funcStart = this.findFunctionStart(lines, symbol.name);
      if (funcStart === -1) {
        return [];
      }
      
      // Extract function body
      const bodyLines = this.extractFunctionBody(lines, funcStart);
      const bodyText = bodyLines.join('\n');
      
      // Find all function calls using regex
      const callees = this.extractFunctionCalls(bodyText, symbol.uri, lines);
      
      // Remove duplicates by name
      const seen = new Set<string>();
      return callees.filter(c => {
        if (seen.has(c.name) || c.name === symbol.name) {
          return false;
        }
        seen.add(c.name);
        return true;
      });
    } catch (error) {
      console.error(`Error parsing ${symbol.uri}:`, error);
      return [];
    }
  }

  private findFunctionStart(lines: string[], funcName: string): number {
    const pattern = new RegExp(`\\b${funcName}\\s*\\(`, 'g');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      // Skip comments and forward declarations
      if (line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) {
        continue;
      }
      // Check if it's a function definition (has body)
      if (pattern.test(line) && !line.endsWith(';')) {
        return i;
      }
      // Check next few lines for opening brace
      if (pattern.test(line)) {
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          if (lines[j].includes('{')) {
            return i;
          }
          if (lines[j].trim().startsWith(';')) {
            break; // Forward declaration
          }
        }
      }
    }
    return -1;
  }

  private extractFunctionBody(lines: string[], startLine: number): string[] {
    const body: string[] = [];
    let braceCount = 0;
    let started = false;
    
    for (let i = startLine; i < lines.length; i++) {
      const line = lines[i];
      
      for (const char of line) {
        if (char === '{') {
          started = true;
          braceCount++;
        } else if (char === '}') {
          braceCount--;
        }
      }
      
      if (started) {
        body.push(line);
        if (braceCount === 0) {
          break;
        }
      }
    }
    
    return body;
  }

  private extractFunctionCalls(bodyText: string, uri: string, allLines: string[]): Symbol[] {
    const callees: Symbol[] = [];
    
    // Pattern: identifier followed by parentheses
    // Exclude control flow keywords
    const callPattern = /\b([a-zA-Z_]\w*)\s*\(/g;
    const excludeKeywords = new Set([
      'if', 'for', 'while', 'switch', 'return', 'sizeof',
      'static_cast', 'dynamic_cast', 'reinterpret_cast', 'const_cast'
    ]);
    
    let match;
    while ((match = callPattern.exec(bodyText)) !== null) {
      const funcName = match[1];
      if (!excludeKeywords.has(funcName)) {
        // Try to find line number in original file
        const lineIndex = this.findCallLine(allLines, funcName);
        callees.push(new Symbol(funcName, uri, lineIndex + 1, 'function'));
      }
    }
    
    return callees;
  }

  private findCallLine(lines: string[], funcName: string): number {
    const pattern = new RegExp(`\\b${funcName}\\s*\\(`);
    for (let i = 0; i < lines.length; i++) {
      if (pattern.test(lines[i]) && !lines[i].trim().startsWith('//')) {
        return i;
      }
    }
    return 0;
  }
}
