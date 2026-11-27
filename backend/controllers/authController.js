import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import generateToken from '../utils/generateToken.js';

// Compared against when the email does not exist, so both failures take similar time.
const DUMMY_HASH = bcrypt.hashSync('timing-protection-only', 12);

const sendAuthResponse = (res, statusCode, user) => {
  res.status(statusCode).json({
    success: true,
    token: generateToken(user._id),
    user: user.toJSON(),
  });
};

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    const message = 'An account with this email already exists';
    throw new ApiError(409, message, [{ field: 'email', message }]);
  }

  const user = await User.create({ name, email, password });

  sendAuthResponse(res, 201, user);
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = user
    ? await user.comparePassword(password)
    : await bcrypt.compare(password, DUMMY_HASH);

  // Same message for both cases so attackers cannot discover registered emails here
  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  sendAuthResponse(res, 200, user);
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({ success: true, user: req.user.toJSON() });
}
