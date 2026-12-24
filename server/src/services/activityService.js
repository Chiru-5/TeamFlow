const Activity = require('../models/Activity');

const logActivity = async ({ actor, project, task = null, action, description }) => {
  return Activity.create({
    actor,
    project,
    task,
    action,
    description,
  });
};

module.exports = { logActivity };
