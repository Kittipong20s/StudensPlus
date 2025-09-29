export const isEmail = (val) => /\S+@\S+\.\S+/.test(val);
export const isPhone = (val) => /^[0-9]{10}$/.test(val);
export const isPassword = (val) => val && val.length >= 4;
export const isName = (val) => /^[ก-๙a-zA-Z\s]+$/.test(val);