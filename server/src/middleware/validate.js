const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const validateBody = (schema) => (req, _res, next) => {
  const parsed = schema.parse(req.body);
  req.body = parsed;
  next();
};

const validateObjectId = (paramName = 'id') => (req, _res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new AppError(`Invalid ${paramName} format`, 400));
  }
  return next();
};

module.exports = { validateBody, validateObjectId };
