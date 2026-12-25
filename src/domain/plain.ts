/** Lower case, no punctuation, one space around each word, so names can be compared and found inside a sentence. */
export const plain = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `
