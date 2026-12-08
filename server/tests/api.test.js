import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import ExcelJS from 'exceljs';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { getCookieOptions } from '../middleware/auth';
import { connectDatabase, disconnectDatabase } from '../config/db';
import createApp from '../app';
import Admin from '../models/Admin';
import Registration from '../models/Registration';
import Counter from '../models/Counter';
import EventSettings from '../models/EventSettings';
import AuditLog from '../models/AuditLog';

let mongod;
let app;

const TEST_ENV = {
  port: 5000,
  nodeEnv: 'test',
  isProduction: false,
  mongodbUri: '',
  mongodbDbName: 'business_meetup_2027_test',
  jwtSecret: 'test-jwt-secret-key-minimum-32-characters-long-123456',
  jwtExpiresIn: '2h',
  clientUrl: 'http://localhost:5173',
  smtp: { configured: false, host: '', port: 587, user: '', pass: '', from: '' },
  organizerEmail: '',
  organizerPhone: '',
  dataRetentionDays: 365,
  serveClient: false,
};

const ADMIN_EMAIL = 'testadmin@example.com';
const ADMIN_PASS = 'TestAdmin@2027!';

function makeRegistrationPayload(index = 1, overrides = {}) {
  const num = String(index).padStart(4, '0');
  return {
    fullName: `Synthetic Participant ${index}`,
    mobileNumber: `+91 98200${num}1`.slice(0, 14),
    whatsappNumber: `+91 98200${num}1`.slice(0, 14),
    email: `participant${index}@synthetic.example.com`,
    city: index % 2 === 0 ? 'Mumbai' : 'Pune',
    state: 'Maharashtra',
    businessName: `Synthetic Enterprise ${index}`,
    designation: 'Founder & CEO',
    businessCategory: 'Information Technology & Software',
    companyWebsite: 'example.com',
    businessAddress: `Plot ${index}, Industrial Estate, Talegaon, Pune`,
    privacyConsent: true,
    futureCommunicationConsent: index % 2 === 1,
    ...overrides,
  };
}

describe('Business Meetup 2027 Backend API', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    TEST_ENV.mongodbUri = uri;
    await connectDatabase(uri, TEST_ENV.mongodbDbName);
    app = createApp(() => TEST_ENV, { isTest: true });
  }, 60000);

  afterAll(async () => {
    await disconnectDatabase();
    if (mongod) {
      await mongod.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([
      Registration.deleteMany({}),
      Counter.deleteMany({}),
      EventSettings.deleteMany({}),
      Admin.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    const hashedPassword = await bcrypt.hash(ADMIN_PASS, 10);
    await Admin.create({
      email: ADMIN_EMAIL,
      hashedPassword,
      role: 'super_admin',
      accountStatus: 'Active',
    });
  });

  it('returns healthy status and public event defaults', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.database).toBe('connected');

    const eventRes = await request(app).get('/api/event');
    expect(eventRes.status).toBe(200);
    expect(eventRes.body.event.eventName).toBe('Business Meetup 2027');
    expect(eventRes.body.event.isRegistrationOpen).toBe(true);
  });

  it('validates registration fields, rejects unsafe URLs, and normalizes phone/email/website', async () => {
    const badRes = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(1, {
          companyWebsite: 'javascript:alert(1)',
          privacyConsent: false,
        })
      );
    expect(badRes.status).toBe(400);
    expect(badRes.body.fieldErrors.companyWebsite).toBeTruthy();
    expect(badRes.body.fieldErrors.privacyConsent).toBeTruthy();

    const okRes = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(1, {
          mobileNumber: '9820012345',
          whatsappNumber: '9820012345',
          email: '  Owner.One@Example.COM ',
          businessCategory: 'Other',
          customBusinessCategory: 'Agri Robotics',
          companyWebsite: 'mybusiness.in',
          businessAddress: `${'Plot 12, Industrial Sector, Pune. '.repeat(20)}End`,
          futureCommunicationConsent: false,
        })
      );

    expect(okRes.status).toBe(201);
    expect(okRes.body.confirmation.registrationId).toBe('BM2027-0001');
    expect(okRes.body.confirmation.designation).toBe('Founder & CEO');
    expect(okRes.body.emailNotification.sent).toBe(false);

    const saved = await Registration.findOne({ registrationId: 'BM2027-0001' }).lean();
    expect(saved.mobileNumber).toBe('+919820012345');
    expect(saved.email).toBe('owner.one@example.com');
    expect(saved.businessCategory).toBe('Agri Robotics');
    expect(saved.companyWebsite).toBe('https://mybusiness.in');
    expect(saved.futureCommunicationConsent).toBe(false);
  });

  it('prevents duplicate email/mobile and generates unique IDs under concurrent submissions', async () => {
    const first = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(10, {
          mobileNumber: '+919811100010',
          whatsappNumber: '+919811100010',
        })
      );
    expect(first.status).toBe(201);

    const dup = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(10, {
          mobileNumber: '+919811100010',
          whatsappNumber: '+919811100010',
        })
      );
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('DUPLICATE_REGISTRATION');

    // Concurrent submissions
    const parallelPayloads = [11, 12, 13, 14, 15].map((n) =>
      makeRegistrationPayload(n, {
        mobileNumber: `+9198111000${n}`,
        whatsappNumber: `+9198111000${n}`,
      })
    );
    const results = await Promise.all(
      parallelPayloads.map((p) => request(app).post('/api/registrations').send(p))
    );

    for (const r of results) {
      expect(r.status).toBe(201);
    }

    const ids = results.map((r) => r.body.confirmation.registrationId);
    expect(new Set(ids).size).toBe(5);
  });

  it('enforces admin authentication, CSRF protection, registration management, attendance, exports, and settings closure', async () => {
    // Unauthorized checks
    const unauthDash = await request(app).get('/api/admin/dashboard');
    expect(unauthDash.status).toBe(401);

    const unauthExport = await request(app).get('/api/admin/export/csv');
    expect(unauthExport.status).toBe(401);

    // Invalid login
    const badLogin = await request(app)
      .post('/api/admin/login')
      .send({ email: ADMIN_EMAIL, password: 'WrongPassword123' });
    expect(badLogin.status).toBe(401);

    // Valid login
    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/admin/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASS });
    expect(loginRes.status).toBe(200);
    const csrfToken = loginRes.body.csrfToken;
    expect(csrfToken).toBeTruthy();

    // Seed registration with formula-injection attempt in businessName
    const createRes = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(20, {
          mobileNumber: '+919822200020',
          whatsappNumber: '+919822200020',
          businessName: '=SUM(1+1)',
        })
      );
    expect(createRes.status).toBe(201);

    const listRes = await agent.get('/api/admin/registrations');
    expect(listRes.status).toBe(200);
    expect(listRes.body.registrations).toHaveLength(1);
    const docId = listRes.body.registrations[0]._id;

    // Missing CSRF token on PATCH should be rejected
    const noCsrfRes = await agent
      .patch(`/api/admin/registrations/${docId}/attendance`)
      .send({ attendanceStatus: 'Attended' });
    expect(noCsrfRes.status).toBe(403);

    // Valid attendance update with CSRF token
    const attendRes = await agent
      .patch(`/api/admin/registrations/${docId}/attendance`)
      .set('X-CSRF-Token', csrfToken)
      .send({ attendanceStatus: 'Attended' });
    expect(attendRes.status).toBe(200);
    expect(attendRes.body.registration.attendanceStatus).toBe('Attended');

    // Consent withdrawal
    const consentRes = await agent
      .patch(`/api/admin/registrations/${docId}/consent`)
      .set('X-CSRF-Token', csrfToken)
      .send({ futureCommunicationConsent: false });
    expect(consentRes.status).toBe(200);
    expect(consentRes.body.registration.futureCommunicationConsent).toBe(false);

    // Dashboard & Analytics
    const dashRes = await agent.get('/api/admin/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.stats.totalRegistrations).toBe(1);
    expect(dashRes.body.stats.attendedParticipants).toBe(1);

    const analyticsRes = await agent.get('/api/admin/analytics');
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.analytics.byCity[0].name).toBe('Mumbai');

    // CSV Export formula injection check
    const csvRes = await agent.get('/api/admin/export/csv');
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain("'=SUM(1+1)");

    // Excel Export formula injection check
    const xlsxRes = await agent
      .get('/api/admin/export/excel')
      .buffer(true)
      .parse((res, callback) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => callback(null, Buffer.concat(chunks)));
      });
    expect(xlsxRes.status).toBe(200);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(xlsxRes.body);
    const ws = wb.getWorksheet('Registrations');
    expect(ws.getRow(2).getCell(8).value).toBe("'=SUM(1+1)");

    // Event Settings closure enforcement
    const closeRes = await agent
      .patch('/api/admin/event-settings')
      .set('X-CSRF-Token', csrfToken)
      .send({ registrationStatus: 'Closed' });
    expect(closeRes.status).toBe(200);

    const closedSubmit = await request(app)
      .post('/api/registrations')
      .send(
        makeRegistrationPayload(21, {
          mobileNumber: '+919822200021',
          whatsappNumber: '+919822200021',
        })
      );
    expect(closedSubmit.status).toBe(403);
    expect(closedSubmit.body.code).toBe('REGISTRATION_CLOSED');

    // Delete & Logout
    const delRes = await agent
      .delete(`/api/admin/registrations/${docId}`)
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(200);

    const logoutRes = await agent.post('/api/admin/logout').set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await agent.get('/api/admin/me');
    expect(afterLogout.status).toBe(401);
  });

  it('normalizes trailing slashes in CLIENT_URL CORS allowlist and uses SameSite=None for cross-site HTTPS cookies', async () => {
    const prodApp = createApp(
      () => ({
        ...TEST_ENV,
        isProduction: true,
        clientUrl: 'https://dypcoeibusinessmeet2027-client.vercel.app/',
      }),
      { isTest: true }
    );

    const corsRes = await request(prodApp)
      .get('/api/health')
      .set('Origin', 'https://dypcoeibusinessmeet2027-client.vercel.app');
    expect(corsRes.status).toBe(200);
    expect(corsRes.headers['access-control-allow-origin']).toBe(
      'https://dypcoeibusinessmeet2027-client.vercel.app'
    );

    const fakeReq = {
      get: (header) => {
        if (header === 'origin') return 'https://dypcoeibusinessmeet2027-client.vercel.app';
        if (header === 'host') return 'dypcoei-business-meet-2027.onrender.com';
        return undefined;
      },
    };
    const crossSiteOpts = getCookieOptions({ isProduction: true }, 3600000, fakeReq);
    expect(crossSiteOpts.sameSite).toBe('none');
    expect(crossSiteOpts.secure).toBe(true);
  });
});
