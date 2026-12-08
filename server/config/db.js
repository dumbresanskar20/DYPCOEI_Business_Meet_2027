const dns = require('dns');
const mongoose = require('mongoose');

function ensureSrvDnsServers(uri) {
  if (!uri.startsWith('mongodb+srv://')) return;
  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length > 0 &&
    currentServers.every((s) => s === '127.0.0.1' || s === '::1');
  if (onlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

async function connectDatabase(uri, dbName = 'business_meetup_2027') {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  mongoose.set('strictQuery', true);
  ensureSrvDnsServers(uri);

  const options = {
    dbName,
    serverSelectionTimeoutMS: 10000,
  };

  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    if (
      uri.startsWith('mongodb+srv://') &&
      err?.code === 'ECONNREFUSED' &&
      /querySrv|queryTxt/i.test(err?.syscall || err?.message || '')
    ) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, options);
    } else {
      throw err;
    }
  }

  return mongoose.connection;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
