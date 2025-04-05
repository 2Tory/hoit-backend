"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryptUtil = exports.encryptUtil = void 0;
const crypto_js_1 = require("crypto-js");
const HASH_KEY = process.env.HASH_KEY || 'hoithoithoithoit';
const encryptUtil = (str) => {
    if (!str || typeof str !== 'string')
        return '';
    return crypto_js_1.default.AES.encrypt(str, crypto_js_1.default.enc.Utf8.parse(HASH_KEY), {
        iv: crypto_js_1.default.enc.Utf8.parse(HASH_KEY),
        padding: crypto_js_1.default.pad.Pkcs7,
        mode: crypto_js_1.default.mode.CBC,
    }).toString();
};
exports.encryptUtil = encryptUtil;
const decryptUtil = (encryptedText) => {
    const decipher = crypto_js_1.default.AES.decrypt(encryptedText, crypto_js_1.default.enc.Utf8.parse(HASH_KEY), {
        iv: crypto_js_1.default.enc.Utf8.parse(HASH_KEY),
        padding: crypto_js_1.default.pad.Pkcs7,
        mode: crypto_js_1.default.mode.CBC,
    });
    return decipher.toString(crypto_js_1.default.enc.Utf8);
};
exports.decryptUtil = decryptUtil;
//# sourceMappingURL=index.js.map