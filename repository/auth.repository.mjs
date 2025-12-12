export const getAllUsers = async () => {
    return User.find({}, 'email');
};
import User from '../models/user.model.mjs'; 

export const findUserByEmail = async (email) => {
    return User.findOne({ email });
};

export const countAdmins = async () => {
    return User.countDocuments({ rol: 'admin' });
};

export const createUser = async (userData) => {
    return User.create(userData);
};