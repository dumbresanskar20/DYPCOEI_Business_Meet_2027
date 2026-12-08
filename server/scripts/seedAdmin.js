const bcrypt = require('bcrypt');
const { loadEnv, getEnvConfig } = require('../config/env');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const Admin = require('../models/Admin');
const { getOrCreateEventSettings } = require('../services/eventSettingsService');
const { normalizeEmail } = require('../utils/normalizers');

loadEnv();

async function seedAdmin() {
  try {
    const envConfig = getEnvConfig({ requireDb: true, requireJwt: false });

    const rawEmail = process.env.ADMIN_EMAIL;
    const rawPassword = process.env.ADMIN_PASSWORD;

    if (!rawEmail || !rawPassword) {
      throw new Error(
        'Missing ADMIN_EMAIL or ADMIN_PASSWORD in server/.env. ' +
          'Configure both variables before running npm run seed:admin.'
      );
    }

    const emailResult = normalizeEmail(rawEmail);
    if (!emailResult.valid) {
      throw new Error(`Invalid ADMIN_EMAIL value: ${emailResult.error}`);
    }

    if (rawPassword.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    await connectDatabase(envConfig.mongodbUri, envConfig.mongodbDbName);

    const existingAdmin = await Admin.findOne({ email: emailResult.normalized });
    if (existingAdmin) {
      console.log(
        `Admin account already exists for ${existingAdmin.email}. Skipping creation without overwriting existing password.`
      );
    } else {
      const hashedPassword = await bcrypt.hash(rawPassword, 12);
      await Admin.create({
        email: emailResult.normalized,
        hashedPassword,
        role: 'super_admin',
        accountStatus: 'Active',
      });
      console.log(`Administrator account initialized successfully for ${emailResult.normalized}.`);
    }

    await getOrCreateEventSettings(envConfig);
    console.log('Event settings verified.');
  } catch (error) {
    console.error('[Seed Admin Error]', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seedAdmin();
