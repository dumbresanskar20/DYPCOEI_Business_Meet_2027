import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const bcrypt = require('../../server/node_modules/bcrypt');
const { MongoMemoryServer } = require('../../server/node_modules/mongodb-memory-server');
const { connectDatabase, disconnectDatabase } = require('../../server/config/db');
const createApp = require('../../server/app');
const Admin = require('../../server/models/Admin');
const EventSettings = require('../../server/models/EventSettings');
const Registration = require('../../server/models/Registration');

const ROOT_DIR = path.resolve(import.meta.dirname, '../..');
const CLIENT_DIR = path.join(ROOT_DIR, 'client');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'screenshots');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const ADMIN_EMAIL = 'e2e.admin@synthetic.example.com';
const ADMIN_PASS = 'E2eAdminPass@2027!';

async function runE2E() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  // Build isolated E2E client bundle targeting same-origin /api regardless of local client/.env
  const e2eDistDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bm2027-e2e-dist-'));
  const prevViteApiUrl = process.env.VITE_API_URL;
  process.env.VITE_API_URL = '/api';
  const { build: viteBuild } = await import('../../client/node_modules/vite/dist/node/index.js');
  await viteBuild({
    root: CLIENT_DIR,
    mode: 'e2e',
    logLevel: 'silent',
    build: {
      outDir: e2eDistDir,
      emptyOutDir: true,
    },
  });
  if (prevViteApiUrl === undefined) {
    delete process.env.VITE_API_URL;
  } else {
    process.env.VITE_API_URL = prevViteApiUrl;
  }

  const mongod = await MongoMemoryServer.create();
  const mongoUri = mongod.getUri();

  const envConfig = {
    port: 5055,
    nodeEnv: 'development',
    isProduction: false,
    mongodbUri: mongoUri,
    mongodbDbName: 'business_meetup_2027_e2e',
    jwtSecret: 'e2e-test-jwt-secret-key-minimum-32-chars-123456',
    jwtExpiresIn: '2h',
    clientUrl: 'http://127.0.0.1:5055,http://localhost:5055',
    smtp: { configured: false, host: '', port: 587, user: '', pass: '', from: '' },
    organizerEmail: '',
    organizerPhone: '',
    dataRetentionDays: 365,
    serveClient: true,
  };

  await connectDatabase(mongoUri, envConfig.mongodbDbName);
  await EventSettings.create({ singletonKey: 'default' });
  const hashedPassword = await bcrypt.hash(ADMIN_PASS, 10);
  await Admin.create({
    email: ADMIN_EMAIL,
    hashedPassword,
    role: 'super_admin',
    accountStatus: 'Active',
  });

  const app = createApp(() => envConfig, { isTest: true, clientDistDir: e2eDistDir });
  const server = await new Promise((resolve) => {
    const s = app.listen(5055, '127.0.0.1', () => resolve(s));
  });

  const baseUrl = 'http://127.0.0.1:5055';
  const browser = await chromium.launch({
    headless: true,
    ...(fs.existsSync(CHROME_PATH) ? { executablePath: CHROME_PATH } : {}),
  });

  const pageErrors = [];
  const consoleErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Expected 401/403/409 network logs during negative test assertions are filtered
        if (!text.includes('status of 401') && !text.includes('status of 409') && !text.includes('status of 403')) {
          consoleErrors.push(text);
        }
      }
    });

    // 1. Desktop Homepage & Header Verification
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('header[aria-label="DYPCOEI Institutional Header"]');

    // Confirm coded header uses real HTML text + 3 logos and NEVER the header reference image
    const headerCheck = await page.evaluate(() => {
      const header = document.querySelector('header[aria-label="DYPCOEI Institutional Header"]');
      const imgs = Array.from(header.querySelectorAll('img'));
      const bgStyle = getComputedStyle(header).backgroundImage;
      return {
        textContent: header.textContent,
        imgCount: imgs.length,
        allLogosLoaded: imgs.every((img) => img.complete && img.naturalWidth > 0),
        imgSrcs: imgs.map((img) => img.getAttribute('src') || ''),
        bgIncludesRef: bgStyle.includes('website-header-reference'),
        hasAdminLinkOnPublic: Array.from(document.querySelectorAll('a')).some((a) =>
          (a.getAttribute('href') || '').includes('/admin')
        ),
      };
    });

    assert.equal(headerCheck.imgCount, 3, 'Header must render 3 official logos');
    assert.equal(headerCheck.allLogosLoaded, true, 'All 3 header logos must load');
    assert.equal(headerCheck.bgIncludesRef, false, 'Header must not use reference image in CSS');
    assert.equal(headerCheck.hasAdminLinkOnPublic, false, 'Public page must not expose /admin link');
    assert.ok(headerCheck.textContent.includes('DYPCOEI INCUBATION CENTRE'));
    assert.ok(headerCheck.textContent.includes('Dr. D. Y. Patil College of Engineering & Innovation'));

    // Capture Coded Header & Desktop Homepage screenshots
    const headerLocator = page.locator('header[aria-label="DYPCOEI Institutional Header"]');
    await headerLocator.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'coded-institutional-header.png'),
    });
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'desktop-homepage.png'),
      fullPage: true,
    });

    // Capture above-the-fold laptop viewport (1366x768)
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'laptop-above-fold.png'),
      fullPage: false,
    });

    // Test responsive viewports for zero horizontal overflow
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert.equal(overflow, false, `Horizontal overflow detected at viewport ${width}px`);

      if (width === 390) {
        await page.screenshot({
          path: path.join(SCREENSHOTS_DIR, 'mobile-homepage.png'),
          fullPage: true,
        });
        await headerLocator.screenshot({
          path: path.join(SCREENSHOTS_DIR, 'mobile-institutional-header.png'),
        });
      }
    }

    // Back to desktop 1440px and navigate via Register Now button
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('link', { name: /Register Now/i }).first().click();
    await page.waitForURL('**/registration');

    // Verify 11 participant fields + validation
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'registration-page.png'),
      fullPage: true,
    });

    // Trigger empty submit to verify required validation messages
    await page.getByRole('button', { name: /CONFIRM REGISTRATION/i }).click();
    await page.waitForSelector('text=Full name must be at least 2 characters.');
    const groupLinks = page.locator('a[href^="https://chat.whatsapp.com/"]');
    assert.equal(await groupLinks.count(), 0);

    // Fill all 11 participant fields + WhatsApp auto-copy + Other category
    await page.fill('#fullName', 'Rohan Kulkarni');
    await page.fill('#email', 'rohan.kulkarni@synthetic.example.com');
    await page.fill('#mobileNumber', '+91 9823054321');
    await page.getByLabel('WhatsApp Number Same as Mobile Number').check();
    const waVal = await page.inputValue('#whatsappNumber');
    assert.equal(waVal, '+91 9823054321', 'WhatsApp number must sync with mobile number');

    await page.fill('#city', 'Pune');
    await page.click('#state');
    await page.getByRole('option', { name: 'Maharashtra', exact: true }).click();

    await page.fill('#businessName', 'Kulkarni Industrial Automation');
    await page.fill('#designation', 'Managing Director');

    await page.click('#businessCategory');
    await page.getByRole('option', { name: 'Other', exact: true }).click();
    await page.fill('#customBusinessCategory', 'Precision Robotics');

    await page.fill('#companyWebsite', 'kulkarniautomation.in');
    await page.fill('#businessAddress', 'Plot 42, Talegaon MIDC, Pune 410507');

    await page.check('#privacyConsent');
    await page.check('#futureCommunicationConsent');

    await page.getByRole('button', { name: /CONFIRM REGISTRATION/i }).click();
    await page.waitForSelector('[data-testid="confirmed-registration-id"]');

    const invitation = page.getByRole('dialog', { name: /registration successful/i });
    await invitation.waitFor();
    assert.match(await invitation.innerText(), /Please join the WhatsApp group for further details/);
    const joinLink = invitation.getByRole('link', { name: 'Join WhatsApp Group' });
    const inviteUrl = await joinLink.getAttribute('href');
    assert.ok(inviteUrl?.startsWith('https://chat.whatsapp.com/'));
    assert.equal(await joinLink.getAttribute('target'), '_blank');
    assert.ok(await invitation.getByText(inviteUrl, { exact: true }).isVisible());
    await page.setViewportSize({ width: 360, height: 640 });
    assert.ok(await invitation.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await invitation.getByRole('button', { name: 'View Confirmation' }).click();
    await invitation.waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('link', { name: 'Join WhatsApp Group' }).getAttribute('href'), inviteUrl);
    await page.setViewportSize({ width: 1440, height: 900 });

    const regIdText = await page.textContent('[data-testid="confirmed-registration-id"]');
    assert.equal(regIdText?.trim(), 'BM2027-0001');
    await page.waitForSelector('text=Managing Director');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'registration-success.png'),
      fullPage: true,
    });

    // Verify MongoDB persistence directly
    const dbRecord = await Registration.findOne({ registrationId: 'BM2027-0001' }).lean();
    assert.ok(dbRecord, 'Registration must be persisted in MongoDB');
    assert.equal(dbRecord.businessCategory, 'Precision Robotics');

    // Verify duplicate registration prevention in UI
    await page.getByRole('link', { name: 'Return to Homepage' }).click();
    await page.waitForURL(`${baseUrl}/`);
    await page.getByRole('link', { name: /Register Now/i }).first().click();
    await page.waitForURL('**/registration');
    await page.fill('#fullName', 'Rohan Kulkarni Duplicate');
    await page.fill('#email', 'rohan.kulkarni@synthetic.example.com');
    await page.fill('#mobileNumber', '+91 9823054321');
    await page.getByLabel('WhatsApp Number Same as Mobile Number').check();
    await page.fill('#city', 'Pune');
    await page.click('#state');
    await page.getByRole('option', { name: 'Maharashtra', exact: true }).click();
    await page.fill('#businessName', 'Kulkarni Industrial Automation');
    await page.fill('#designation', 'Director');
    await page.click('#businessCategory');
    await page.getByRole('option', { name: 'Manufacturing', exact: true }).click();
    await page.fill('#businessAddress', 'Plot 42, Talegaon MIDC, Pune');
    await page.check('#privacyConsent');
    await page.getByRole('button', { name: /CONFIRM REGISTRATION/i }).click();
    await page.waitForSelector('text=already exists');
    assert.equal(await groupLinks.count(), 0);

    // Verify Admin Login & Dashboard
    await page.goto(`${baseUrl}/admin`, { waitUntil: 'networkidle' });
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin-login.png'),
      fullPage: true,
    });

    // Invalid login test
    await page.fill('#adminEmail', ADMIN_EMAIL);
    await page.fill('#adminPassword', 'WrongPass999!');
    await page.getByRole('button', { name: /Login to Dashboard/i }).click();
    await page.waitForSelector('text=Invalid email address or password.');

    // Valid login
    await page.fill('#adminPassword', ADMIN_PASS);
    await page.getByRole('button', { name: /Login to Dashboard/i }).click();
    await page.waitForURL('**/admin/dashboard');
    await page.waitForSelector('text=Total Registrations');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin-dashboard.png'),
      fullPage: true,
    });

    // Verify admin sidebar & top navbar stay fixed while scrolling
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(150);
    const adminFixedCheck = await page.evaluate(() => {
      const aside = document.querySelector('aside[aria-label="Admin Navigation Sidebar"]');
      const hdr = document.querySelector('header');
      return {
        scrollY: window.scrollY,
        asideTop: aside ? Math.round(aside.getBoundingClientRect().top) : -1,
        headerTop: hdr ? Math.round(hdr.getBoundingClientRect().top) : -1,
      };
    });
    assert.ok(adminFixedCheck.scrollY > 0, 'Admin dashboard page must scroll');
    assert.equal(adminFixedCheck.asideTop, 0, 'Admin sidebar must remain fixed at top=0 on scroll');
    assert.equal(adminFixedCheck.headerTop, 0, 'Admin header bar must remain fixed at top=0 on scroll');
    await page.evaluate(() => window.scrollTo(0, 0));

    // Registration Management + Attendance + Exports
    await page.getByRole('link', { name: 'Registrations', exact: true }).click();
    await page.waitForURL('**/admin/registrations');
    await page.waitForSelector('text=BM2027-0001');
    await page.click('button[title="Mark Attended"]');
    await page.waitForSelector('span:text-is("Attended")');

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin-registrations.png'),
      fullPage: true,
    });

    const [excelDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Export All Excel' }).click(),
    ]);
    assert.ok(excelDownload.suggestedFilename().endsWith('.xlsx'));

    const [csvDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Export All CSV' }).click(),
    ]);
    assert.ok(csvDownload.suggestedFilename().endsWith('.csv'));

    // Analytics page
    await page.getByRole('link', { name: 'Analytics' }).click();
    await page.waitForURL('**/admin/analytics');
    await page.waitForSelector('text=Registrations by Business Category');
    await page.waitForTimeout(400);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin-analytics.png'),
      fullPage: true,
    });

    // Event Settings closure test
    await page.getByRole('link', { name: 'Event Settings' }).click();
    await page.waitForURL('**/admin/settings');
    await page.selectOption('#registrationStatus', 'Closed');
    await page.getByRole('button', { name: /Save Event Settings/i }).click();
    await page.waitForSelector('text=Event settings saved');

    // Logout
    await page.getByRole('button', { name: /Logout/i }).click();
    await page.waitForURL('**/admin');

    // Confirm public registration page shows closed banner
    await page.goto(`${baseUrl}/registration`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Registration Currently Closed');

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);

    console.log('E2E verification and screenshot capture completed successfully!');
  } finally {
    await browser.close();
    server.close();
    await disconnectDatabase();
    await mongod.stop();
    fs.rmSync(e2eDistDir, { recursive: true, force: true });
  }
}

runE2E().catch((err) => {
  console.error('E2E failed:', err);
  process.exit(1);
});
