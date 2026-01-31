#!/usr/bin/env node
import * as bip39 from 'bip39';
import { BIP32Factory } from 'bip32';
import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from 'tiny-secp256k1';

const bip32 = BIP32Factory(ecc);
bitcoin.initEccLib(ecc);

function generateMnemonic() {
  return bip39.generateMnemonic(128);
}

function mnemonicToKey(mnemonic) {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed);
  return root.derivePath('m/44/0/0/0/0');
}

function createMultisig(key1, key2) {
  const p2wsh = bitcoin.payments.p2wsh({
    redeem: bitcoin.payments.p2ms({ m: 2, pubkeys: [key1.publicKey, key2.publicKey] }),
    network: bitcoin.networks.bitcoin
  });
  
  return {
    address: p2wsh.address,
    redeemScript: p2wsh.redeem.output.toString('hex'),
    pubkeys: [key1.publicKey.toString('hex'), key2.publicKey.toString('hex')]
  };
}

const mnemonic1 = generateMnemonic();
const mnemonic2 = generateMnemonic();
const key1 = mnemonicToKey(mnemonic1);
const key2 = mnemonicToKey(mnemonic2);
const wallet = createMultisig(key1, key2);

console.log(`
🤚 GreasyPalms 2-of-2 Multisig Demo
====================================

ADDRESS: ${wallet.address}

MNE1: ${mnemonic1}
MNE2: ${mnemonic2}

PUBKEY1: ${wallet.pubkeys[0]}
PUBKEY2: ${wallet.pubkeys[1]}

REDEEM SCRIPT: ${wallet.redeemScript}

Both parties hold their own mnemonic. Either can spend alone.
Pure Bitcoin, no custodial wrappers.
`);