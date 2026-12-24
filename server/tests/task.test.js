const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Project = require('../src/models/Project');
const Task = require('../src/models/Task');
const Activity = require('../src/models/Activity');
const { connectDB, disconnectDB } = require('../src/config/db');
const { signToken } = require('../src/utils/jwt');

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/teamflow_test';

describe('Tasks API & Authorization', () => {
  let manager;
  let member;
  let outsider;
  let project;
  let managerCookie;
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

    managerCookie = [`token=${signToken(manager)}`];
    memberCookie = [`token=${signToken(member)}`];
    outsiderCookie = [`token=${signToken(outsider)}`];

    project = await Project.create({
      name: 'Sprint One',
      owner: manager._id,
      members: [manager._id, member._id],
    });
  });

  afterEach(async () => {
    await Promise.all([
      Activity.deleteMany({}),
      Task.deleteMany({}),
      Project.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('creates task for project member and rejects assigning to non-member', async () => {
    const badRes = await request(app)
      .post('/api/tasks')
      .set('Cookie', managerCookie)
      .send({
        title: 'Invalid Assign',
        project: project._id.toString(),
        assignedTo: outsider._id.toString(),
      });
    expect(badRes.statusCode).toBe(400);

    const okRes = await request(app)
      .post('/api/tasks')
      .set('Cookie', managerCookie)
      .send({
        title: 'Build Task Board',
        project: project._id.toString(),
        assignedTo: member._id.toString(),
        priority: 'HIGH',
        labels: ['frontend', 'kanban'],
      });
    expect(okRes.statusCode).toBe(201);
    expect(okRes.body.data.task.title).toBe('Build Task Board');
    expect(okRes.body.data.task.assignedTo._id).toBe(member._id.toString());
  });

  it('allows project member to update task status and blocks outsider with 403', async () => {
    const task = await Task.create({
      title: 'Fix Auth Cookie',
      project: project._id,
      createdBy: manager._id,
      assignedTo: member._id,
    });

    const outRes = await request(app)
      .patch(`/api/tasks/${task._id}/status`)
      .set('Cookie', outsiderCookie)
      .send({ status: 'IN_PROGRESS' });
    expect(outRes.statusCode).toBe(403);

    const memRes = await request(app)
      .patch(`/api/tasks/${task._id}/status`)
      .set('Cookie', memberCookie)
      .send({ status: 'COMPLETED' });
    expect(memRes.statusCode).toBe(200);
    expect(memRes.body.data.task.status).toBe('COMPLETED');
  });

  it('supports search, filtering by assignedTo=me, and deletion', async () => {
    const t1 = await Task.create({
      title: 'Implement Search',
      project: project._id,
      createdBy: manager._id,
      assignedTo: member._id,
      priority: 'URGENT',
    });
    await Task.create({
      title: 'Write Docs',
      project: project._id,
      createdBy: manager._id,
      priority: 'LOW',
    });

    const searchRes = await request(app)
      .get('/api/tasks?search=Search&assignedTo=me')
      .set('Cookie', memberCookie);
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.data.items).toHaveLength(1);
    expect(searchRes.body.data.items[0].title).toBe('Implement Search');

    const delRes = await request(app)
      .delete(`/api/tasks/${t1._id}`)
      .set('Cookie', managerCookie);
    expect(delRes.statusCode).toBe(200);
  });
});
