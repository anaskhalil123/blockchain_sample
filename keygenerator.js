/*
when we don't use the private and public key, any one can make transaction
and any one can spent coin, that not for hem...

so, we use a public and private key to make it secure from things like this.


so I can spent the coin in the wallet if i have the private key of it. 

so the wallet will be secure..
*/

const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

// generate new public and private keys
const key = ec.genKeyPair();
const publicKey = key.getPublic('hex');
const privateKey = key.getPrivate('hex');


console.log();
console.log('private key: ', privateKey);

console.log();
console.log('public key: ', publicKey);

