import * as vscode from 'vscode';

export class Config {
  private static instance: Config;

  private constructor() {}

  static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  private getConfig(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration('callgraph');
  }

  get defaultDepth(): number {
    return this.getConfig().get('defaultDepth', 3);
  }

  get maxNodes(): number {
    return this.getConfig().get('maxNodes', 100);
  }

  get preferredParser(): string {
    return this.getConfig().get('preferredParser', 'auto');
  }

  get showLineNumbers(): boolean {
    return this.getConfig().get('showLineNumbers', true);
  }

  get lspTimeout(): number {
    return this.getConfig().get('lspTimeout', 5000);
  }

  get cacheSize(): number {
    return this.getConfig().get('cacheSize', 1000);
  }
}
