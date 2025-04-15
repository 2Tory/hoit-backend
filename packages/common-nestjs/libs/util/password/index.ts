import * as bcrypt from 'bcryptjs';

/**
 * 비밀번호 생성
 * @Description: Generate password
 */
export const generatePassword = async (
  password: string,
): Promise<{ password: string; passwordSalts: string }> => {
  const passwordSalts = await bcrypt.genSalt(10);
  const hashPassword = await bcrypt.hash(password, passwordSalts);

  return { password: hashPassword, passwordSalts };
};

/**
 * 비밀번호 비교
 * @Description: Compare password
 */
export const comparePassword = async (
  password: string,
  hashPassword: string,
): Promise<boolean> => {
  return await bcrypt.compare(password, hashPassword);
};
