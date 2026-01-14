const SHA256 = require('crypto-js/sha256'); //get from the library
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

class Transaction {
    constructor(fromAddress, toAddress, amount) {
        this.fromAddress = fromAddress;
        this.toAddress = toAddress;
        this.amount = amount;
    }

    // create a SHA256 of the transaction
    calculateHash() {
        return SHA256(this.fromAddress + this.toAddress + this.amount).toString();
    }

    // Signs a transaction with the sigingKey  to store it on the blockchain
    signTransaction(siginingKey) {
        /*To make sure that the transaction from address is equal the public key */
        if (siginingKey.getPublic('hex') !== this.fromAddress) {
            throw new Error('You cannot sign transaction for the wallet!');
        }

        const hashTx = this.calculateHash();
        const sig = siginingKey.sign(hashTx, 'base64');

        this.signature = sig.toDER('hex');
    }

    // Checks if the signature is valid 
    isValid() {
        // is the transaction signature is valid?!
        if (this.fromAddress === null) return true;

        if (!this.signature || this.signature.length === 0) {
            throw new Error('No signature in this transaction');
        }

        const publicKey = ec.keyFromPublic(this.fromAddress, 'hex');

        return publicKey.verify(this.calculateHash(), this.signature);
    }
}

class Block {
    constructor(timestamp, transactions, perviousHash = '') {
        this.timestamp = timestamp;
        this.transactions = transactions;
        this.perviousHash = perviousHash;
        this.hash = this.calculateHash();
        this.nonce = 0; // variable that will changed to get the wanted hash
    }

    // Returns the SHA256 of this block 
    calculateHash() {
        // this will take the properties of the block and calculate the hash of the block
        // the hash identidy the bloack in the blockchain....
        return SHA256(this.perviousHash +
            this.timestamp + JSON.stringify(this.transactions) + this.nonce).toString();
    }

    // Starts the mining process on the block, It changes the 'nonce' util the hash of the block begin 
    // with the difficulty number of zeros

    minBlock(difficulty) {
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        console.log("Block mined: " + this.hash);
    }

    // Validates all the transactions inside this block 
    hasValidTransactions() {
        for (const tx of this.transactions) {
            if (!tx.isValid()) {
                return false;
            }
        }
        return true;
    }
}

class BlockChain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 2;
        this.pendingTransactions = [];
        this.miningReward = 100;
    }

    // the first Block in the blockchain could the Genesis
    // and it should be added manually 

    createGenesisBlock() {
        return new Block("01/01/2026", "Genesis Block", "0");
    }

    //  Takes all the pending transactions, puts them in a Block and starts the
    //   mining process.

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    // addBlock(newBlock) {
    //     newBlock.perviousHash = this.getLatestBlock().hash;
    //     newBlock.minBlock(this.difficulty);
    //     this.chain.push(newBlock);
    // }

    minePendingTransactions(miningRewardAddress) {
        let block = new Block(Date.now, this.pendingTransactions, this.getLatestBlock().hash);
        block.minBlock(this.difficulty);

        console.log('Block successfully mined, with hash' , block.hash);
        this.chain.push(block);

        // 
        this.pendingTransactions = [
            new Transaction(null, miningRewardAddress, this.miningReward)
        ];
    }

    // Add a new transaction to the list of pending transactions 
    addTransaction(transaction) {
        if (!transaction.fromAddress || !transaction.toAddress) {
            throw new Error('Transaction must have from and to Address');
        }
        if (!transaction.isValid()) {
            throw new Error('Cannot add invalid transaction to chain');
        }
        this.pendingTransactions.push(transaction);
    }

    // Returns the balance of a given wallet address.
    getBalanceOfAddress(address) {
        let balance = 100;
        for (const block of this.chain) {
            for (const trans of block.transactions) {
                if (trans.fromAddress === address) {
                    balance -= trans.amount;
                }

                if (trans.toAddress === address) {
                    balance += trans.amount;
                }
            }
        }

        return balance;
    }

    // check all the blocks and its transactions inside the blockchain 
    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i]; // the same block, in the hash
            const previousBlock = this.chain[i - 1]; // the previous block in the hash

            if (!currentBlock.hasValidTransactions()) {
                console.log('the error in hasValidTransactions');
                return false;
            }
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                console.log('the error in currentBlock.calculateHash');
                return false;
            }
            if (currentBlock.perviousHash !== previousBlock.hash) {
                console.log('the error in perviousHash !== previousBlock.hash');
                return false;
            }
        }
        return true;
    }
}

module.exports.BlockChain = BlockChain;
module.exports.Transaction = Transaction; 