const ADJ = ['Brave','Swift','Merry','Calm','Bright','Pixel','Neon']
const NOUN = ['Falcon','Otter','Panda','Cheetah','Turtle','Fox','Beetle']

export function generateRandomName() {
    return `${ADJ[Math.floor(Math.random()*ADJ.length)]}${NOUN[Math.floor(Math.random()*NOUN.length)]}${Math.floor(Math.random()*90+10)}`
}