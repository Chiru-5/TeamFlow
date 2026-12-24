const { env, validateEnv } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');

const seed = async () => {
  validateEnv();
  await connectDB(env.mongodbUri);

  await Promise.all([
    Activity.deleteMany({}),
    Comment.deleteMany({}),
    Task.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [admin, manager, member1, member2] = await User.create([
    {
      name: 'Alex Rivera',
      email: 'admin@teamflow.dev',
      password: 'Password123',
      role: 'ADMIN',
    },
    {
      name: 'Sarah Chen',
      email: 'manager@teamflow.dev',
      password: 'Password123',
      role: 'MANAGER',
    },
    {
      name: 'Marcus Johnson',
      email: 'marcus@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    },
    {
      name: 'Priya Patel',
      email: 'priya@teamflow.dev',
      password: 'Password123',
      role: 'MEMBER',
    },
  ]);

  const now = Date.now();
  const day = 86400000;

  const project1 = await Project.create({
    name: 'TeamFlow Platform V1',
    description: 'Core SaaS task and project management release.',
    owner: manager._id,
    members: [manager._id, member1._id, member2._id],
    status: 'ACTIVE',
    startDate: new Date(now - 14 * day),
    deadline: new Date(now + 21 * day),
  });

  const project2 = await Project.create({
    name: 'Cloud Infrastructure Audit',
    description: 'Security hardening, rate limiting, and monitoring setup.',
    owner: admin._id,
    members: [admin._id, manager._id, member1._id],
    status: 'ACTIVE',
    startDate: new Date(now - 7 * day),
    deadline: new Date(now + 14 * day),
  });

  const tasks = await Task.create([
    {
      title: 'Design authentication cookie flow',
      description: 'Implement HTTP-only JWT cookie signing and verification.',
      project: project1._id,
      assignedTo: member1._id,
      createdBy: manager._id,
      status: 'COMPLETED',
      priority: 'HIGH',
      dueDate: new Date(now - 2 * day),
      labels: ['backend', 'security'],
    },
    {
      title: 'Build Kanban drag-and-drop board',
      description: 'Support 4 workflow columns with instant backend sync.',
      project: project1._id,
      assignedTo: member2._id,
      createdBy: manager._id,
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      dueDate: new Date(now + 3 * day),
      labels: ['frontend', 'ui'],
    },
    {
      title: 'Write integration tests for task authorization',
      description: 'Verify project membership checks on task status updates.',
      project: project1._id,
      assignedTo: member1._id,
      createdBy: manager._id,
      status: 'IN_REVIEW',
      priority: 'MEDIUM',
      dueDate: new Date(now + 5 * day),
      labels: ['testing'],
    },
    {
      title: 'Configure production CORS and Helmet headers',
      description: 'Restrict origins and enable secure cookie flags.',
      project: project2._id,
      assignedTo: member1._id,
      createdBy: admin._id,
      status: 'TODO',
      priority: 'HIGH',
      dueDate: new Date(now - 1 * day),
      labels: ['devops', 'security'],
    },
  ]);

  await Comment.create({
    task: tasks[1]._id,
    author: manager._id,
    content: 'Please ensure mobile viewports remain usable without horizontal overflow.',
  });

  await Activity.create([
    {
      actor: manager._id,
      project: project1._id,
      action: 'PROJECT_CREATED',
      description: 'Created project "TeamFlow Platform V1"',
    },
    {
      actor: manager._id,
      project: project1._id,
      task: tasks[0]._id,
      action: 'TASK_COMPLETED',
      description: 'Completed "Design authentication cookie flow"',
    },
    {
      actor: manager._id,
      project: project1._id,
      task: tasks[1]._id,
      action: 'COMMENT_ADDED',
      description: 'Commented on "Build Kanban drag-and-drop board"',
    },
  ]);

  console.log('Seeded TeamFlow database successfully.');
  console.log('Demo credentials (password: Password123):');
  console.log('  ADMIN:   admin@teamflow.dev');
  console.log('  MANAGER: manager@teamflow.dev');
  console.log('  MEMBER:  marcus@teamflow.dev');
  await disconnectDB();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
