import { Page } from '@playwright/test';

export class SnapshotHelper {
  /**
   * Wait for page to be fully loaded before taking snapshot
   */
  static async waitForPageReady(page: Page, options?: {
    timeout?: number;
    waitForNetworkIdle?: boolean;
    waitForSelectors?: string[];
    hideSelectors?: string[];
    additionalWait?: number;
  }) {
    const {
      timeout = 15000,
      waitForNetworkIdle = true,
      waitForSelectors = [],
      hideSelectors = [],
      additionalWait = 500
    } = options || {};

    // 1. Wait for DOM to be ready
    await page.waitForLoadState('domcontentloaded', { timeout });

    // 2. Wait for specific selectors if provided
    for (const selector of waitForSelectors) {
      try {
        await page.waitForSelector(selector, { state: 'visible', timeout: 5000 });
      } catch (error) {
        console.warn(`Selector "${selector}" not found, continuing...`);
      }
    }

    // 3. Hide elements that might cause flaky screenshots
    if (hideSelectors.length > 0) {
      for (const selector of hideSelectors) {
        await page.locator(selector).evaluateAll(elements => {
          elements.forEach(el => {
            (el as HTMLElement).style.visibility = 'hidden';
          });
        }).catch(() => {
          // Ignore if selector doesn't exist
        });
      }
    }

    // 4. Wait for network to be idle if requested
    if (waitForNetworkIdle) {
      await page.waitForLoadState('networkidle', { timeout });
    }

    // 5. Wait for images to load
    await page.waitForFunction(() => {
      const images = Array.from(document.querySelectorAll('img'));
      return images.every(img => img.complete || img.naturalWidth > 0);
    }, { timeout: 5000 }).catch(() => {
      console.warn('Some images may not have loaded completely');
    });

    // 6. Additional wait for animations/transitions
    if (additionalWait > 0) {
      await page.waitForTimeout(additionalWait);
    }
  }

  /**
   * Common selectors that often cause flaky screenshots
   */
  static getCommonFlakeySelectors(): string[] {
    return [
      '[data-testid="timestamp"]',
      '.timestamp',
      '.current-time',
      '.loading',
      '.spinner',
      '.skeleton',
      '.blinking',
      '.cursor',
      'video',
      'iframe[src*="youtube"]',
      'iframe[src*="vimeo"]'
    ];
  }

  /**
   * Take a stable screenshot with common waiting strategies
   */
  static async takeStableScreenshot(page: Page, name: string, options?: {
    fullPage?: boolean;
    hideFlakeyElements?: boolean;
    customWaitSelectors?: string[];
    customHideSelectors?: string[];
  }) {
    const {
      fullPage = false,
      hideFlakeyElements = true,
      customWaitSelectors = [],
      customHideSelectors = []
    } = options || {};

    const hideSelectors = hideFlakeyElements 
      ? [...this.getCommonFlakeySelectors(), ...customHideSelectors]
      : customHideSelectors;

    await this.waitForPageReady(page, {
      waitForSelectors: customWaitSelectors,
      hideSelectors
    });

    return page.screenshot({
      fullPage,
      path: name.endsWith('.png') ? name : `${name}.png`
    });
  }
}