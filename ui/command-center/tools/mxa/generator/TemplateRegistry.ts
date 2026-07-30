export class TemplateRegistry {

  private templates = new Map<string, string>();

  register(
    name: string,
    template: string
  ): void {
    this.templates.set(name, template);
  }

  get(name: string): string | undefined {
    return this.templates.get(name);
  }

  has(name: string): boolean {
    return this.templates.has(name);
  }
}
