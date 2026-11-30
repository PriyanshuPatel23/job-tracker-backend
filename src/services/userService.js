const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  JWT_ACCESS_SECRET,
  ACCESS_TOKEN_TTL,
  BCRYPT_SYNC,
} = require("../config/envConfig");
const {
  createUser,
  findUser,
  findUserById,
  updateUserById,
} = require("../repository/userRepository");

const buildAuthResponse = (user) => {
  const accessToken = jwt.sign(
    { sub: user._id, role: user.role },
    JWT_ACCESS_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL },
  );

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
  };
};

const registerUser = async (userData) => {
  try {
    const hashedPassword = await bcrypt.hash(userData.password, BCRYPT_SYNC);
    const user = await createUser({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
    });

    return buildAuthResponse(user);
  } catch (error) {
    throw error;
  }
};

const userlogin = async (userEmail, password) => {
  try {
    const user = await findUser(userEmail);
    const isMatch = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !isMatch) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      error.code = "INVALID_CREDENTIALS";
      throw error;
    }

    return buildAuthResponse(user);
  } catch (error) {
    throw error;
  }
};

const getUserProfile = async (id) => {
  try {
    const user = await findUserById(id);
    if (!user) {
      const error = new Error("User Not Found");
      error.code = "NOT_FOUND";
      error.statusCode = 404;
      throw error;
    }
    return user;
  } catch (error) {
    throw error;
  }
};

const updateUser = async (id, userData) => {
  try {
    const user = await updateUserById(id, userData);
    if(!user){
      const error = new Error("User Not Found");
      error.code = "NOT_FOUND"
      error.statusCode = 404
      throw error;
    }
    return user;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  registerUser,
  userlogin,
  getUserProfile,
  updateUser
};
