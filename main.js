const { BlockChain, Transaction } = require('./blockchain');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');


const myKey = ec.keyFromPrivate('713c8a82e3ea590a59fb6ae2fbe9d679a7e8740512907a28d9b029436897ca24');
const myWalletAddress = myKey.getPublic('hex');

let newCoin = new BlockChain();

const tx1 = new Transaction(myWalletAddress, 'public ket goes here', 10); // transaction to send 100 coins

/*Sign the transaction*/
tx1.signTransaction(myKey);
newCoin.addTransaction(tx1);

newCoin.minePendingTransactions(myWalletAddress);

console.log('\nBalance of wallet is', newCoin.getBalanceOfAddress(myWalletAddress));

console.log('Is Chain Valid?', newCoin.isChainValid());


/*
::::::::::::::::::::::::::::::::::::About minBlock() method::::::::::::::::::::::::::::::::::::
In Bitcoin, miners (المعدنين), must create a block whose hash starts with a specific number of zeros
for example (00000abc).

So the miners need to try millions or billions of hashes nefore finding one that works!
and this consumes a lot of CPU/GPU power and electricity.

Difficulty means how hard is the task, for example if the requried zeros is more (harder), 
and if the required zeros is little (easier).

Bitcoin (for example) automatically adjusts the difficulty to keep block creation at a stable speed.


::::::::::::::::: Transactions:::::::::::::
Transactions is the data that the block contains. Block can containes more than one transaction.
in the case of Bitcoin, there were a Pending Transactiones, because the new Block created after 10 minutes, and
in this time many transactions occured, so it stored in place , to be added in the new Block later... 
*/