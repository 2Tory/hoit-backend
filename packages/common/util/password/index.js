"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.comparePassword = exports.generatePassword = void 0;
const bcrypt = require("bcryptjs");
const generatePassword = async (password) => {
    const passwordSalts = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, passwordSalts);
    return { password: hashPassword, passwordSalts };
};
exports.generatePassword = generatePassword;
const comparePassword = async (password, hashPassword) => {
    return await bcrypt.compare(password, hashPassword);
};
exports.comparePassword = comparePassword;
//# sourceMappingURL=index.js.map