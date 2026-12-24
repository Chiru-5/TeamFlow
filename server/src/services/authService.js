const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');

const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  // Self-registration always assigns MEMBER role to prevent privilege escalation
  const user = await User.create({
    name,
    email,
    password,
    role: 'MEMBER',
  });

  const token = signToken(user);
  return { user, token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  const safeUser = user.toJSON();
  return { user: safeUser, token };
};

module.exports = { registerUser, loginUser };
