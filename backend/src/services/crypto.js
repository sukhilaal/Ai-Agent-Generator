import crypto from'node:crypto';
const key=()=>{const raw=process.env.TOKEN_ENCRYPTION_KEY;if(!raw||!(/^[a-f0-9]{64}$/i).test(raw))throw new Error('TOKEN_ENCRYPTION_KEY must be 64 hex characters');return Buffer.from(raw,'hex')};
export function encrypt(value){const iv=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',key(),iv),data=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);return [iv.toString('hex'),cipher.getAuthTag().toString('hex'),data.toString('hex')].join(':')}
export function decrypt(value){const [iv,tag,data]=value.split(':');const d=crypto.createDecipheriv('aes-256-gcm',key(),Buffer.from(iv,'hex'));d.setAuthTag(Buffer.from(tag,'hex'));return JSON.parse(Buffer.concat([d.update(Buffer.from(data,'hex')),d.final()]).toString('utf8'))}
