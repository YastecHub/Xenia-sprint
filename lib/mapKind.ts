/** Clinical levels (medical courses) and tests (100 level) sit between lessons and check the ones before them. */
export const isCheck = (title: string) => /^(Clinical Level|Test \d)/.test(title);
export const isTest = (title: string) => /^Test \d/.test(title);
