export declare const generatePassword: (password: string) => Promise<{
    password: string;
    passwordSalts: string;
}>;
export declare const comparePassword: (password: string, hashPassword: string) => Promise<boolean>;
