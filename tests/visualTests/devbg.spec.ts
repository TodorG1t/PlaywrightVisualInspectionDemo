import { test, expect } from '@playwright/test';
import { SnapshotHelper } from '../../utils/snapshot-helper';
import * as advancedConfig from './testData-config.json';

test.describe('Visual testing', () => {
    const testList = advancedConfig.testSuites.testList;
    
    testList.environments.forEach((env) => {
        test(`Main Page: ${env.name}`, async ({ page }) => {
            // Set viewport based on JSON config
            await page.setViewportSize(env.viewport);
            
            // Navigate to URL
            await page.setViewportSize(env.viewport);
            await page.goto(env.url);

            // Use advanced wait conditions from JSON
            await SnapshotHelper.waitForPageReady(page, {
                waitForNetworkIdle: env.waitConditions.networkIdle,
                waitForSelectors: env.waitConditions.selectors
            });

            // Wait for layout stability
            await page.waitForTimeout(1000); // Allow time for any layout shifts

            // Take screenshot with custom threshold
            await expect(page).toHaveScreenshot(env.snapshotConfig.name, {
                threshold: env.snapshotConfig.threshold,
                clip: { 
                    // Center square calculation
                    x: (env.viewport.width - 800) / 2 + 200,    // Center horizontally (800px wide square)
                    y: (env.viewport.height - 600) / 2,   // Center vertically (600px tall square) 
                    width: 800,                           // Square width
                    height: 600                           // Square height
                },
                // Full page screenshot (ignores scrollbars)
                fullPage: true
            });
        });
    });
});
