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

describe('Dashboard API', () => {
  let manager;
  let member;
  let outsider;
  let managerCookie;
  let outsiderCookie;

  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    manager = await User.create({
      name: 'Manager One',
      email: 'manager@teamflow.dev',
      password: 'Password123',
      role: 'MANAGER',
    });
    member = await User.create({
      name: 'Member One',
      email: 'member@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });
    outsider = await User.create({
      name: 'Outsider',
      email: 'outsider@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    });

    managerCookie = [`token=${signToken(manager)}`];
    outsiderCookie = [`token=${signToken(outsider)}`];

    const project = await Project.create({
      name: 'Core Platform',
      owner: manager._id,
      members: [manager._id, member._id],
      status: 'ACTIVE',
    });

    const yesterday = new Date(Date.now() - 86400000);
    const tomorrow = new Date(Date.now() + 86400000);

    const t1 = await Task.create({
      title: 'Overdue Task',
      project: project._id,
      createdBy: manager._id,
      assignedTo: member._id,
      status: 'TODO',
      priority: 'URGENT',
      dueDate: yesterday,
    });

    await Task.create({
      title: 'Completed Task',
      project: project._id,
      createdBy: manager._id,
      status: 'COMPLETED',
      priority: 'HIGH',
      dueDate: tomorrow,
    });

    await Task.create({
      title: 'Upcoming Task',
      project: project._id,
      createdBy: manager._id,
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      dueDate: tomorrow,
    });

    await Activity.create({
      actor: manager._id,
      project: project._id,
      task: t1._id,
      action: 'TASK_CREATED',
      description: 'Created Overdue Task',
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

  it('returns accurate scoped overview counts for project member/owner', async () => {
    const res = await request(app).get('/api/dashboard/overview').set('Cookie', managerCookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual({
      totalProjects: 1,
      totalTasks: 3,
      completedTasks: 1,
      pendingTasks: 2,
      overdueTasks: 1,
    });
  });

  it('returns zero counts for outsider with no accessible projects', async () => {
    const res = await request(app).get('/api/dashboard/overview').set('Cookie', outsiderCookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalProjects).toBe(0);
    expect(res.body.data.totalTasks).toBe(0);
  });

  it('returns task statistics grouped by status and priority', async () => {
    const res = await request(app)
      .get('/api/dashboard/task-statistics')
      .set('Cookie', managerCookie);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.byStatus).toHaveLength(4);
    expect(res.body.data.byPriority).toHaveLength(4);
    const urgent = res.body.data.byPriority.find((p) => p.priority === 'URGENT');
    expect(urgent.count).toBe(1);
  });

  it('returns recent activity and upcoming deadlines', async () => {
    const [actRes, deadRes] = await Promise.all([
      request(app).get('/api/dashboard/recent-activity').set('Cookie', managerCookie),
      request(app).get('/api/dashboard/upcoming-deadlines').set('Cookie', managerCookie),
    ]);

    expect(actRes.statusCode).toBe(200);
    expect(actRes.body.data.activities).toHaveLength(1);
    expect(deadRes.statusCode).toBe(200);
    expect(deadRes.body.data.tasks).toHaveLength(2);
  });
});
