# Playwright Visual Inspection

This project contains visual regression tests using Playwright, focused on automated screenshot comparison and visual testing across different environments.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [Visual Testing Details](#visual-testing-details)
- [Snapshot Management](#snapshot-management)
- [Troubleshooting](#troubleshooting)
- [Best Practices](#best-practices)

## 🔧 Prerequisites

Before getting started, make sure you have:

- **Node.js** (version 16 or higher)
- **npm** package manager
- **Google Chrome** browser (configured in playwright.config.ts)

## 📦 Installation

### 1. Clone or navigate to the project directory
```powershell
cd C:\Work\Projects\PlaywrightVisualInspection
```

### 2. Install dependencies
```powershell
npm install
```

### 3. Install Playwright browsers
```powershell
npx playwright install
```

### 4. Install system dependencies (if needed)
```powershell
npx playwright install-deps
```

## 📁 Project Structure

```
PlaywrightVisualInspection/
├── package.json                   # Dependencies and npm scripts
├── playwright.config.ts           # Main Playwright configuration
├── README.md                      # This file
├── .gitignore                     # Git ignore rules
│
├── test-results/                  # Test artifacts and failure screenshots
│
├── tests/
│   ├── snapshots/                 # Baseline snapshots for visual comparison
│   │   └── visualTests/
│   │       └── devbg.spec.ts/
│   │           └── devbg-snapshot.png
│   │
│   └── visualTests/               # Visual test specifications
│       ├── devbg.spec.ts          # DevBG visual test
│       └── testData-config.json   # Test configuration data
│
├── utils/
│   └── snapshot-helper.ts         # Helper utilities for waiting and snapshots
│
└── ci/                            # CI/CD configuration files
```

## ⚙️ Configuration

### Playwright Configuration (`playwright.config.ts`)

Key settings configured for visual testing:

- **Browser**: Google Chrome (branded browser channel)
- **Viewport**: 1920x1080 (consistent across tests)
- **Workers**: 1 (sequential test execution for consistency)
- **Retries**: 0 (no automatic retries)

#### Visual Testing Tolerances:

```typescript
expect: {
  toHaveScreenshot: {
    maxDiffPixels: 1000,      // Up to 1000 pixels can differ (~0.05% of 1920x1080)
    threshold: 0.2,            // 20% color difference per pixel allowed
    animations: 'disabled',    // Disable animations for consistency
    scale: 'css'              // Use CSS scale for consistent rendering
  }
}
```

### Test Data Configuration (`testData-config.json`)

Tests use JSON configuration files for data-driven testing:

```json
{
  "testSuites": {
    "testList": {
      "description": "DevBG Main Page Visual inspection",
      "environments": [
        {
          "name": "DevBG",
          "url": "https://dev.bg",
          "viewport": { "width": 1920, "height": 1080 },
          "waitConditions": {
            "selectors": ["main#primary"],
            "networkIdle": true,
            "timeout": 10000
          },
          "snapshotConfig": {
            "name": "screenshot-name.png",
            "threshold": 0.2
          }
        }
      ]
    }
  }
}
```

## 🚀 Running Tests

### Available npm Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run main test (devbg.spec.ts) in headed mode |
| `npm run update-snapshots` | Update/create baseline screenshots |
| `npm run test-file` | Run all tests in the tests directory in headed mode |

### Basic Test Execution

```powershell
# Run the main visual test with browser visible
npm test

# Update baseline screenshots (use after making intentional UI changes)
npm run update-snapshots

# Run all tests in headed mode
npm run test-file

```

### Advanced Test Execution

```powershell
# Run specific test file
npx playwright test tests/visualTests/devbg.spec.ts

# Run tests with debug mode (step through test execution)
npx playwright test --debug

# Run tests and open HTML report
npx playwright test
npx playwright show-report

# Run tests with specific browser
npx playwright test --project="Google Chrome"

# Run in headless mode (no visible browser)
npx playwright test --headed=false

# Update only specific snapshot
npx playwright test tests/visualTests/devbg.spec.ts --update-snapshots

# Run with more verbose output
npx playwright test --reporter=line

# Run tests with retries
npx playwright test --retries=2
```

### Custom Test File Execution

The `test-file` script in `package.json` is designed to run specific test files:

```powershell
# Modify the script in package.json to specify your test file
"test-file": "npx playwright test tests/visualTests/YOUR_TEST.spec.ts --headed"
```

## 🧪 Test Structure

### How Tests Work

1. **Data-Driven Testing**: Tests iterate over JSON configuration files containing different environments
2. **Dynamic Test Generation**: Each environment in the JSON creates a separate test case
3. **Visual Regression**: Screenshots are taken and compared against baseline images
4. **Wait Strategies**: Tests wait for network idle and specific selectors before capturing screenshots

### Current Test Example: `devbg.spec.ts`

```typescript
// 1. Set viewport size from JSON config
await page.setViewportSize(env.viewport);

// 2. Navigate to URL
await page.goto(env.url);

// 3. Wait for page readiness using SnapshotHelper
await SnapshotHelper.waitForPageReady(page, {
    waitForNetworkIdle: env.waitConditions.networkIdle,
    waitForSelectors: env.waitConditions.selectors
});

// 4. Wait for layout stability
await page.waitForTimeout(1000);

// 5. Take screenshot with custom clipping and threshold
await expect(page).toHaveScreenshot(env.snapshotConfig.name, {
    threshold: env.snapshotConfig.threshold,
    clip: { 
        // Captures a centered 800x600 area
        x: (env.viewport.width - 800) / 2 + 200,
        y: (env.viewport.height - 600) / 2,
        width: 800,
        height: 600
    },
    fullPage: true
});
```

### Snapshot Helper (`utils/snapshot-helper.ts`)

The `SnapshotHelper` utility provides robust waiting strategies:

#### Key Features:
- **Network Idle Detection**: Waits until no network requests for 500ms
- **Selector Waiting**: Waits for specific DOM elements to be visible
- **Image Loading**: Ensures all images are loaded before screenshots
- **Animation Handling**: Provides delays for animations/transitions
- **Element Hiding**: Can hide flaky elements (timestamps, cursors, etc.)

#### Usage Example:
```typescript
await SnapshotHelper.waitForPageReady(page, {
    timeout: 15000,
    waitForNetworkIdle: true,
    waitForSelectors: ['main#primary', '.content-loaded'],
    hideSelectors: ['.timestamp', '.loading'],
    additionalWait: 500
});
```

## 👁️ Visual Testing Details

### Screenshot Comparison

Tests compare current screenshots against baseline images stored in the `tests/snapshots/` directory:

```
tests/snapshots/visualTests/devbg.spec.ts/
└── devbg-snapshot.png  (baseline snapshot)
```

When tests run, Playwright:
1. Takes a new screenshot of the page
2. Compares it pixel-by-pixel with the baseline
3. Reports differences that exceed the configured thresholds
4. Generates diff images in `test-results/` on failure

### Tolerance Settings Explained

| Setting | Value | Description | Example |
|---------|-------|-------------|---------|
| `maxDiffPixels` | 1000 | Max different pixels | Small UI elements (32×32 square) |
| `threshold` | 0.2 | Color difference per pixel | Light gray vs medium gray |
| `maxDiffPixelRatio` | 0.2 | Percentage of different pixels | 20% of image can differ |

### Common Visual Differences Handled

✅ **Automatically Handled**:
- Scrollbar appearance variations
- Font rendering differences
- Anti-aliasing variations
- Minor loading state differences
- Small layout shifts

❌ **Will Cause Test Failures**:
- Major UI elements changes
- Significant content differences
- Large color scheme changes

## 🐛 Troubleshooting

### Common Issues and Solutions

#### 1. **Test Fails: "Screenshot comparison failed"**
**Problem**: Snapshots taken before page fully loads

**Solution**: Increase wait time or add specific selectors
```typescript
// In testData-config.json
"waitConditions": {
    "selectors": ["main#primary", ".content-loaded"],
    "networkIdle": true,
    "timeout": 15000
}
```

Or update snapshots if UI changes are intentional:
```powershell
npm run update-snapshots
```

#### 2. **Network Timeout Issues**
**Problem**: Page takes too long to load

**Solution**: Increase timeout in test configuration
```json
"waitConditions": {
    "timeout": 30000
}
```

#### 3. **Snapshots Are Taken Too Early**
**Problem**: Components not loaded when screenshot is captured

**Solution**: Use `SnapshotHelper.waitForPageReady()` with specific selectors:
```typescript
await SnapshotHelper.waitForPageReady(page, {
    waitForNetworkIdle: true,
    waitForSelectors: ['main', '.loaded-indicator'],
    additionalWait: 1000
});
```

#### 4. **Flaky Tests (Pass/Fail Randomly)**
**Problem**: Dynamic content causes inconsistent screenshots

**Solution**: Hide dynamic elements before taking screenshot
```typescript
await SnapshotHelper.waitForPageReady(page, {
    hideSelectors: ['.timestamp', '.current-time', '.loading']
});
```

#### 5. **Browser Not Found**
**Problem**: Playwright browsers not installed

**Solution**: Reinstall browsers
```powershell
npx playwright install
```

#### Playwright HTML Report
```powershell
# Run tests
npx playwright test

# Open HTML report
npx playwright show-report
```

The Playwright report shows:
- Test results summary
- Screenshot comparisons (expected vs actual vs diff)
- Detailed error information
- Test execution timeline

## 📚 Best Practices

### 1. **Creating New Visual Tests**

#### Step 1: Create a new test file
```typescript
// tests/visualTests/mypage.spec.ts
import { test, expect } from '@playwright/test';
import { SnapshotHelper } from '../../utils/snapshot-helper';
import * as config from './testData-config.json';

test.describe('My Page Visual Testing', () => {
    const tests = config.testSuites.myPageTests;
    
    tests.environments.forEach((env) => {
        test(`${env.name} - Visual Check`, async ({ page }) => {
            await page.setViewportSize(env.viewport);
            await page.goto(env.url);
            
            await SnapshotHelper.waitForPageReady(page, {
                waitForNetworkIdle: env.waitConditions.networkIdle,
                waitForSelectors: env.waitConditions.selectors
            });
            
            await expect(page).toHaveScreenshot(env.snapshotConfig.name, {
                threshold: env.snapshotConfig.threshold
            });
        });
    });
});
```

#### Step 2: Update testData-config.json
```json
{
  "testSuites": {
    "myPageTests": {
      "description": "My Page Visual Tests",
      "environments": [
        {
          "name": "Environment Name",
          "url": "https://example.com",
          "viewport": { "width": 1920, "height": 1080 },
          "waitConditions": {
            "selectors": ["main", ".content"],
            "networkIdle": true,
            "timeout": 10000
          },
          "snapshotConfig": {
            "name": "mypage-snapshot.png",
            "threshold": 0.2
          }
        }
      ]
    }
  }
}
```

#### Step 3: Generate baseline snapshots
```powershell
npx playwright test tests/visualTests/mypage.spec.ts --update-snapshots
```

### 2. **Handling Dynamic Content**

Always wait for the page to be fully loaded before taking snapshots:

```typescript
// Wait for network idle
await page.waitForLoadState('networkidle');

// Wait for specific elements
await page.waitForSelector('main#primary', { state: 'visible' });

// Wait for images to load
await page.waitForFunction(() => {
    const images = Array.from(document.querySelectorAll('img'));
    return images.every(img => img.complete);
});

// Use the helper (recommended)
await SnapshotHelper.waitForPageReady(page, {
    waitForNetworkIdle: true,
    waitForSelectors: ['main', '.loaded-content']
});
```

### 3. **Managing Snapshot Updates**

Only update snapshots when UI changes are intentional:

```powershell
# Review current failures first
npx playwright test

# Update all snapshots if changes are expected
npm run update-snapshots

# Update specific test snapshots
npx playwright test tests/visualTests/devbg.spec.ts --update-snapshots
```

### 4. **Preventing Flaky Tests**

**Hide dynamic elements:**
```typescript
await SnapshotHelper.waitForPageReady(page, {
    hideSelectors: [
        '.timestamp',
        '.current-time',
        '.loading',
        '.spinner',
        '.cursor-blink'
    ]
});
```

**Use consistent viewport:**
```typescript
await page.setViewportSize({ width: 1920, height: 1080 });
```

**Disable animations:**
```typescript
// Already configured globally in playwright.config.ts
animations: 'disabled'
```

### 5. **Organizing Test Data**

Keep test configurations centralized in JSON files:
- ✅ Easy to add new environments
- ✅ Non-developers can update test URLs
- ✅ Clear separation of test logic and test data
- ✅ Reusable across multiple test files

### 6. **CI/CD Integration**

The project is configured with reporting for CI/CD:

```typescript
// playwright.config.ts
reporter: process.env.CI ? [
    ['html', { open: 'never' }]
] : [...]
```

## 📊 Snapshot Management

### Snapshot Lifecycle

1. **Initial Creation**: Run tests with `--update-snapshots` to create baseline images
2. **Comparison**: Subsequent test runs compare against baseline
3. **Update**: When UI changes are intentional, update snapshots
4. **Version Control**: Commit snapshots to git for team consistency

### Snapshot Storage

```
tests/snapshots/
└── visualTests/
    └── devbg.spec.ts/
        └── devbg-snapshot.png  ← Baseline snapshot
```

### When to Update Snapshots

✅ **Update when:**
- Intentional UI/design changes
- New features are added
- Bug fixes change visual appearance
- Test configuration changes (viewport, clipping, etc.)

❌ **Don't update when:**
- Tests are failing due to actual bugs
- Random/intermittent failures occur
- You haven't verified the visual differences

### Best Practices for Snapshots

1. **Review diffs carefully** before updating
2. **Use version control** to track snapshot changes
3. **Document** why snapshots were updated in commits
4. **Keep snapshots small** by using clipping when possible

## 📊 Visual Testing Strategy

This project implements a comprehensive visual regression testing strategy:

- **Data-Driven Testing**: Configuration-based test generation
- **Consistent viewport sizing** (1920x1080)
- **Intelligent wait strategies** (network idle + selector visibility)
- **Flexible tolerance settings** (handles minor browser variations)
- **Automated baseline management** (easy snapshot updates)
- **Clipping support** (focus on specific page areas)

## 🔍 Debugging Tips

### View Visual Diffs

When tests fail, Playwright generates comparison images:

```
test-results/
└── visualTests-devbg-spec-ts-Main-Page-DevBG-chromium/
    ├── devbg-snapshot-actual.png    ← What was captured
    ├── devbg-snapshot-expected.png  ← Baseline snapshot
    └── devbg-snapshot-diff.png      ← Visual difference
```

### Debug Mode

```powershell
# Step through test execution
npx playwright test --debug

# Run with headed browser to see what's happening
npx playwright test --headed

# Run specific test with debug
npx playwright test tests/visualTests/devbg.spec.ts --debug --headed
```

### Inspect Page Elements

Create a debug test to identify selectors:

```typescript
test('debug page', async ({ page }) => {
    await page.goto('https://example.com');
    await page.pause(); // Opens Playwright Inspector
});
```

## 🤝 Contributing

When adding new tests:

1. **Create test file** in `tests/visualTests/`
2. **Update JSON configuration** with test data
3. **Generate baseline snapshots** with `--update-snapshots`
4. **Verify tests pass** locally
5. **Document special requirements** in comments
6. **Commit snapshots** to version control

### Naming Conventions

- **Test files**: `{page-name}.spec.ts`
- **Snapshots**: `{page-name}-{description}.png`
- **Configs**: `testData-config.json`

---

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Playwright Visual Comparisons](https://playwright.dev/docs/test-snapshots)
- [Best Practices for Visual Testing](https://playwright.dev/docs/best-practices)

## 📄 License

This project is part of the PlaywrightVisualInspection test suite.

---

**Last Updated**: October 2025  
**Playwright Version**: ^1.55.1  
**Node Version**: 16+