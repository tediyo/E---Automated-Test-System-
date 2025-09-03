import puppeteer, { Browser, Page } from 'puppeteer';
import { TestStep, TestExecution } from '../types';
import { io } from '../index';

export class PuppeteerExecutor {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async executeTest(
    executionId: string,
    url: string,
    steps: TestStep[],
    timeout: number = 30000
  ): Promise<{
    status: 'passed' | 'failed';
    duration: number;
    steps: Array<{
      action: string;
      status: string;
      time: number;
    }>;
    metrics: {
      cpuUsage: string;
      memoryUsage: string;
    };
    screenshots: string[];
  }> {
    const startTime = Date.now();
    const screenshots: string[] = [];
    let stepResults: Array<{
      action: string;
      status: string;
      time: number;
    }> = [];

    try {
      // Launch browser
      this.browser = await puppeteer.launch({
        headless: false, // Show browser window
        defaultViewport: null,
        args: ['--start-maximized', '--no-sandbox']
      });

      this.page = await this.browser.newPage();
      
      // Enable performance monitoring
      await this.page.setCacheEnabled(false);
      
      // Navigate to URL
      await this.page.goto(url, { waitUntil: 'networkidle2', timeout });
      
      // Emit progress update
      io.to(`execution-${executionId}`).emit('test-progress', {
        executionId,
        step: 0,
        status: 'running',
        message: 'Browser launched and navigated to URL'
      });

      // Execute each step
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const stepStartTime = Date.now();
        
        try {
          await this.executeStep(step, timeout);
          
          const stepDuration = Date.now() - stepStartTime;
          stepResults.push({
            action: step.action,
            status: 'passed',
            time: stepDuration
          });

          // Emit step completion
          io.to(`execution-${executionId}`).emit('test-progress', {
            executionId,
            step: i + 1,
            status: 'passed',
            message: `Step ${i + 1} completed: ${step.action}`,
            duration: stepDuration
          });

          // Take screenshot after each step
          const screenshot = await this.page!.screenshot({ 
            encoding: 'base64',
            fullPage: true 
          });
          screenshots.push(screenshot);

        } catch (error) {
          const stepDuration = Date.now() - stepStartTime;
          stepResults.push({
            action: step.action,
            status: 'failed',
            time: stepDuration
          });

          // Take error screenshot
          const errorScreenshot = await this.page!.screenshot({ 
            encoding: 'base64',
            fullPage: true 
          });
          screenshots.push(errorScreenshot);

          // Emit step failure
          io.to(`execution-${executionId}`).emit('test-progress', {
            executionId,
            step: i + 1,
            status: 'failed',
            message: `Step ${i + 1} failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            duration: stepDuration
          });

          throw error;
        }
      }

      const totalDuration = Date.now() - startTime;
      
      // Emit test completion
      io.to(`execution-${executionId}`).emit('test-complete', {
        executionId,
        status: 'passed',
        duration: totalDuration,
        message: 'Test completed successfully'
      });

      return {
        status: 'passed',
        duration: totalDuration,
        steps: stepResults,
        metrics: {
          cpuUsage: 'N/A', // Puppeteer doesn't provide CPU usage
          memoryUsage: 'N/A'
        },
        screenshots
      };

    } catch (error) {
      const totalDuration = Date.now() - startTime;
      
      // Emit test failure
      io.to(`execution-${executionId}`).emit('test-complete', {
        executionId,
        status: 'failed',
        duration: totalDuration,
        message: `Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      });

      return {
        status: 'failed',
        duration: totalDuration,
        steps: stepResults,
        metrics: {
          cpuUsage: 'N/A',
          memoryUsage: 'N/A'
        },
        screenshots
      };

    } finally {
      // Keep browser open for 5 seconds so user can see the final state
      setTimeout(async () => {
        if (this.browser) {
          await this.browser.close();
          this.browser = null;
          this.page = null;
        }
      }, 5000);
    }
  }

  private async executeStep(step: TestStep, timeout: number): Promise<void> {
    if (!this.page) throw new Error('Page not initialized');

    switch (step.action) {
      case 'goto':
        if (step.value) {
          await this.page.goto(step.value, { 
            waitUntil: 'networkidle2', 
            timeout: step.timeout || timeout 
          });
        }
        break;

      case 'type':
        if (step.selector && step.value) {
          await this.page.waitForSelector(step.selector, { timeout: step.timeout || timeout });
          await this.page.type(step.selector, step.value);
        }
        break;

      case 'click':
        if (step.selector) {
          await this.page.waitForSelector(step.selector, { timeout: step.timeout || timeout });
          await this.page.click(step.selector);
        }
        break;

      case 'wait':
        if (step.value) {
          const waitTime = parseInt(step.value);
          await this.page.waitForTimeout(waitTime);
        }
        break;

      case 'assert':
        if (step.selector && step.expectedOutcome) {
          await this.page.waitForSelector(step.selector, { timeout: step.timeout || timeout });
          const elementText = await this.page.$eval(step.selector, el => el.textContent);
          if (elementText !== step.expectedOutcome) {
            throw new Error(`Assertion failed: expected "${step.expectedOutcome}", got "${elementText}"`);
          }
        }
        break;

      default:
        throw new Error(`Unknown action: ${step.action}`);
    }
  }
}

