import type { TestResult, HarnessConfig } from '@ai-engineer-test/shared';
import { formatDuration } from '@ai-engineer-test/shared';

export type TestFn = () => Promise<void>;

interface TestCase {
  id: string;
  name: string;
  fn: TestFn;
  tags: string[];
}

export class TestHarness {
  private tests: TestCase[] = [];
  private results: TestResult[] = [];
  private config: HarnessConfig;

  constructor(config: Partial<HarnessConfig> = {}) {
    this.config = {
      mcpEndpoint: config.mcpEndpoint ?? 'stdio',
      timeout: config.timeout ?? 30000,
      retries: config.retries ?? 0,
      parallel: config.parallel ?? false,
    };
  }

  register(name: string, fn: TestFn, tags: string[] = []): void {
    const id = `test-${this.tests.length + 1}-${name.replace(/\s+/g, '-').toLowerCase()}`;
    this.tests.push({ id, name, fn, tags });
  }

  async run(filter?: { tags?: string[] }): Promise<TestResult[]> {
    let testsToRun = this.tests;

    if (filter?.tags?.length) {
      testsToRun = testsToRun.filter(t =>
        filter.tags!.some(tag => t.tags.includes(tag))
      );
    }

    console.log(`\n🧪 Running ${testsToRun.length} tests...\n`);
    const startAll = performance.now();

    if (this.config.parallel) {
      this.results = await Promise.all(
        testsToRun.map(test => this.runSingle(test))
      );
    } else {
      this.results = [];
      for (const test of testsToRun) {
        this.results.push(await this.runSingle(test));
      }
    }

    const totalDuration = performance.now() - startAll;
    this.printSummary(totalDuration);
    return this.results;
  }

  private async runSingle(test: TestCase): Promise<TestResult> {
    const start = performance.now();
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.config.retries; attempt++) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout after ${this.config.timeout}ms`)), this.config.timeout)
        );

        await Promise.race([test.fn(), timeoutPromise]);
        const duration = performance.now() - start;

        console.log(`  ✅ ${test.name} (${formatDuration(duration)})`);
        return {
          testId: test.id,
          passed: true,
          duration,
          timestamp: new Date(),
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < this.config.retries) {
          console.log(`  🔄 ${test.name} - Retry ${attempt + 1}/${this.config.retries}`);
        }
      }
    }

    const duration = performance.now() - start;
    console.log(`  ❌ ${test.name} (${formatDuration(duration)}) - ${lastError?.message}`);
    return {
      testId: test.id,
      passed: false,
      duration,
      error: lastError?.message,
      timestamp: new Date(),
    };
  }

  private printSummary(totalDuration: number): void {
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;

    console.log(`\n${'─'.repeat(50)}`);
    console.log(`📊 Results: ${passed} passed, ${failed} failed, ${this.results.length} total`);
    console.log(`⏱️  Duration: ${formatDuration(totalDuration)}`);
    console.log(`${'─'.repeat(50)}\n`);

    if (failed > 0) {
      console.log('❌ Failed tests:');
      this.results
        .filter(r => !r.passed)
        .forEach(r => console.log(`   - ${r.testId}: ${r.error}`));
      console.log();
    }
  }

  getResults(): TestResult[] {
    return [...this.results];
  }
}
