const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');
const Comment = require('../src/models/Comment');
const Activity = require('../src/models/Activity');
const { connectDB, disconnectDB } = require('../src/config/db');
const { signToken } = require('../src/utils/jwt');

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/teamflow_test';

describe('Comments & Activity API', () => {
  let manager;
  let member;
  let outsider;
  let task;
  let memberCookie;
  let outsiderCookie;

  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    manager = await User.create({
      name: 'Manager',
      email: 'mgr@teamflow.dev',
      password: 'Password123',
      role: 'MANAGER',
    });
    member = await User.create({
      name: 'Member',
      email: 'mem@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });
    outsider = await User.create({
      name: 'Outsider',
      email: 'out@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });

    memberCookie = [`token=${signToken(member)}`];
    outsiderCookie = [`token=${signToken(outsider)}`];

    const project = await Project.create({
      name: 'Alpha',
      owner: manager._id,
      members: [manager._id, member._id],
    });
    task = await Task.create({
      title: 'Review PR',
      project: project._id,
      createdBy: manager._id,
      assignedTo: member._id,
    });
  });

  afterEach(async () => {
    await Promise.all([
      Activity.deleteMany({}),
      Comment.deleteMany({}),
      Task.deleteMany({}),
      Project.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('creates, lists, and deletes comments with access control and activity logging', async () => {
    const outRes = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set('Cookie', outsiderCookie)
      .send({ content: 'Unauthorized comment' });
    expect(outRes.statusCode).toBe(403);

    const emptyRes = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set('Cookie', memberCookie)
      .send({ content: '   ' });
    expect(emptyRes.statusCode).toBe(400);

    const createRes = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set('Cookie', memberCookie)
      .send({ content: 'Looks good to me!' });
    expect(createRes.statusCode).toBe(201);
    const commentId = createRes.body.data.comment._id;

    const listRes = await request(app)
      .get(`/api/tasks/${task._id}/comments`)
      .set('Cookie', memberCookie);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.items).toHaveLength(1);

    const actRes = await request(app).get('/api/activity').set('Cookie', memberCookie);
    expect(actRes.statusCode).toBe(200);
    expect(actRes.body.data.items.length).toBeGreaterThanOrEqual(1);

    const outDel = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Cookie', outsiderCookie);
    expect(outDel.statusCode).toBe(403);

    const memDel = await request(app)
      .delete(`/api/comments/${commentId}`)
      .set('Cookie', memberCookie);
    expect(memDel.statusCode).toBe(200);
  });
});
