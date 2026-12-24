const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Activity = require('../src/models/Activity');
const { connectDB, disconnectDB } = require('../src/config/db');
const { signToken } = require('../src/utils/jwt');

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/teamflow_test';

describe('Projects API & Resource Authorization', () => {
  let manager1;
  let manager2;
  let member;
  let m1Cookie;
  let m2Cookie;
  let memberCookie;

  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    manager1 = await User.create({
      name: 'Manager One',
      email: 'm1@teamflow.dev',
      password: 'Password123',
      role: 'MANAGER',
    });
    manager2 = await User.create({
      name: 'Manager Two',
      email: 'm2@teamflow.dev',
      password: 'Password123',
      role: 'MANAGER',
    });
    member = await User.create({
      name: 'Member One',
      email: 'mem@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });

    m1Cookie = [`token=${signToken(manager1)}`];
    m2Cookie = [`token=${signToken(manager2)}`];
    memberCookie = [`token=${signToken(member)}`];
  });

  afterEach(async () => {
    await Promise.all([Activity.deleteMany({}), Project.deleteMany({}), User.deleteMany({})]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('allows MANAGER to create a project and blocks MEMBER with 403', async () => {
    const mRes = await request(app)
      .post('/api/projects')
      .set('Cookie', memberCookie)
      .send({ name: 'Unauthorized Project' });
    expect(mRes.statusCode).toBe(403);

    const res = await request(app)
      .post('/api/projects')
      .set('Cookie', m1Cookie)
      .send({ name: 'TeamFlow V2', description: 'Main roadmap' });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.project.name).toBe('TeamFlow V2');
    expect(res.body.data.project.members).toHaveLength(1);
  });

  it('prevents an unrelated manager from editing or deleting another manager project', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Cookie', m1Cookie)
      .send({ name: 'Owned by M1' });
    const projectId = createRes.body.data.project._id;

    const editRes = await request(app)
      .patch(`/api/projects/${projectId}`)
      .set('Cookie', m2Cookie)
      .send({ name: 'Hijacked' });
    expect(editRes.statusCode).toBe(403);

    const delRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Cookie', m2Cookie);
    expect(delRes.statusCode).toBe(403);
  });

  it('manages project members and enforces project access for members', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Cookie', m1Cookie)
      .send({ name: 'Collab Project' });
    const projectId = createRes.body.data.project._id;

    const beforeAdd = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Cookie', memberCookie);
    expect(beforeAdd.statusCode).toBe(403);

    const addRes = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Cookie', m1Cookie)
      .send({ userId: member._id.toString() });
    expect(addRes.statusCode).toBe(200);
    expect(addRes.body.data.project.members).toHaveLength(2);

    const dupRes = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Cookie', m1Cookie)
      .send({ userId: member._id.toString() });
    expect(dupRes.statusCode).toBe(409);

    const afterAdd = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Cookie', memberCookie);
    expect(afterAdd.statusCode).toBe(200);

    const remRes = await request(app)
      .delete(`/api/projects/${projectId}/members/${member._id}`)
      .set('Cookie', m1Cookie);
    expect(remRes.statusCode).toBe(200);
    expect(remRes.body.data.project.members).toHaveLength(1);
  });

  it('returns 400 for invalid ObjectId and 404 for missing project', async () => {
    const badId = await request(app).get('/api/projects/not-valid-id').set('Cookie', m1Cookie);
    expect(badId.statusCode).toBe(400);

    const fakeId = new mongoose.Types.ObjectId().toString();
    const missing = await request(app).get(`/api/projects/${fakeId}`).set('Cookie', m1Cookie);
    expect(missing.statusCode).toBe(404);
  });
});
