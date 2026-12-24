const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const { connectDB, disconnectDB } = require('../src/config/db');
const { signToken } = require('../src/utils/jwt');

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/teamflow_test';

describe('Users & Settings API', () => {
  let member;
  let memberCookie;

  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    member = await User.create({
      name: 'Member User',
      email: 'user@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });
    memberCookie = [`token=${signToken(member)}`];
  });

  afterEach(async () => {
    await Promise.all([Project.deleteMany({}), User.deleteMany({})]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('lists users with search and updates profile without allowing role escalation', async () => {
    const listRes = await request(app).get('/api/users?search=Member').set('Cookie', memberCookie);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.items).toHaveLength(1);

    const profRes = await request(app)
      .patch('/api/users/profile')
      .set('Cookie', memberCookie)
      .send({ name: 'Updated Name', role: 'ADMIN' });
    expect(profRes.statusCode).toBe(200);
    expect(profRes.body.data.user.name).toBe('Updated Name');
    expect(profRes.body.data.user.role).toBe('MEMBER');
  });

  it('verifies current password before changing password', async () => {
    const badRes = await request(app)
      .patch('/api/users/password')
      .set('Cookie', memberCookie)
      .send({ currentPassword: 'WrongPassword1', newPassword: 'NewPassword123' });
    expect(badRes.statusCode).toBe(400);

    const okRes = await request(app)
      .patch('/api/users/password')
      .set('Cookie', memberCookie)
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword123' });
    expect(okRes.statusCode).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'user@teamflow.dev',
      password: 'NewPassword123',
    });
    expect(loginRes.statusCode).toBe(200);
  });
});
